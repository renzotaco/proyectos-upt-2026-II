#!/usr/bin/env python3
"""
Bot interactivo de Telegram para el SOC Wazuh.

Se ejecuta como proceso independiente del envio automatico de alertas
(custom-telegram), al cual NO reemplaza: ese canal sigue empujando alertas
de alta severidad sin intervencion del usuario. Este bot solo responde
cuando alguien escribe un comando o toca un boton en el chat.

Requiere la variable de entorno TELEGRAM_BOT_TOKEN (no incluir el token
en texto plano en este archivo ni en el repositorio).
"""
import json
import os
import re
import subprocess
import requests
import time

TOKEN = os.environ["TELEGRAM_BOT_TOKEN"]
API = f"https://api.telegram.org/bot{TOKEN}"
AGENT_CONTROL = "/var/ossec/bin/agent_control"
ALERTS_JSON = "/var/ossec/logs/alerts/alerts.json"

MENU = {
    "inline_keyboard": [
        [{"text": "Estado de agentes", "callback_data": "estado"},
         {"text": "Ultimas alertas", "callback_data": "alertas"}],
        [{"text": "Cambios FIM", "callback_data": "fim"},
         {"text": "Ayuda", "callback_data": "ayuda"}],
    ]
}


def send(chat_id, text, markup=None):
    data = {"chat_id": chat_id, "text": text[:4000]}
    if markup:
        data["reply_markup"] = json.dumps(markup)
    r = requests.post(f"{API}/sendMessage", data=data, timeout=20)
    if r.status_code != 200:
        print("sendMessage failed ->", r.status_code, r.text[:300])


def answer_callback(callback_id):
    requests.post(f"{API}/answerCallbackQuery", data={"callback_query_id": callback_id}, timeout=20)


def set_commands():
    commands = [
        {"command": "estado", "description": "Lista los agentes y si estan conectados"},
        {"command": "alertas", "description": "Ultimas alertas de severidad alta"},
        {"command": "fim", "description": "Ultimos cambios de integridad detectados"},
        {"command": "ayuda", "description": "Lista de comandos disponibles"},
    ]
    requests.post(f"{API}/setMyCommands", json={"commands": commands}, timeout=20)


def cmd_estado(chat_id):
    out = subprocess.run([AGENT_CONTROL, "-l"], capture_output=True, text=True).stdout
    send(chat_id, out or "Sin respuesta de agent_control.")


def _tail_alerts(n):
    try:
        with open(ALERTS_JSON, "r", encoding="utf-8", errors="ignore") as f:
            return f.readlines()[-n:]
    except FileNotFoundError:
        return None


def cmd_alertas(chat_id, n=5):
    lines = _tail_alerts(200)
    if lines is None:
        send(chat_id, "No se encontro el log de alertas.")
        return
    altas = [l for l in lines if '"level":1' in l or '"level": 1' in l or re.search(r'"level":\s*(1[0-9]|[7-9])', l)]
    muestra = (altas[-n:] or lines[-n:])
    send(chat_id, "".join(muestra) or "Sin alertas recientes.")


def cmd_fim(chat_id, n=5):
    lines = _tail_alerts(500)
    if lines is None:
        send(chat_id, "No se encontro el log de alertas.")
        return
    fim = [l for l in lines if '"syscheck"' in l or '"rule":{"level":7,"description":"Integrity' in l or '"groups":["syscheck"' in l]
    send(chat_id, "".join(fim[-n:]) or "Sin cambios FIM recientes en el log.")


def cmd_ayuda(chat_id):
    send(chat_id,
         "/estado - lista de agentes y conectividad\n"
         "/alertas - ultimas alertas de severidad alta\n"
         "/fim - ultimos cambios de integridad detectados\n"
         "/ayuda - este mensaje\n\n"
         "Tambien puedes usar los botones de abajo.",
         markup=MENU)


def dispatch(action, chat_id):
    if action == "estado":
        cmd_estado(chat_id)
    elif action == "alertas":
        cmd_alertas(chat_id)
    elif action == "fim":
        cmd_fim(chat_id)
    elif action in ("ayuda", "start"):
        cmd_ayuda(chat_id)


def handle_update(update):
    if "callback_query" in update:
        cq = update["callback_query"]
        chat_id = cq["message"]["chat"]["id"]
        answer_callback(cq["id"])
        dispatch(cq.get("data", ""), chat_id)
        return
    msg = update.get("message", {})
    chat_id = msg.get("chat", {}).get("id")
    text = (msg.get("text") or "").strip()
    if not chat_id or not text.startswith("/"):
        return
    action = text[1:].split("@")[0].split()[0]
    dispatch(action, chat_id)


def main():
    set_commands()
    offset = None
    while True:
        params = {"timeout": 0}
        if offset:
            params["offset"] = offset
        try:
            r = requests.get(f"{API}/getUpdates", params=params, timeout=20)
            resp = r.json()
            if not resp.get("ok"):
                print("getUpdates not ok:", resp)
        except requests.exceptions.RequestException as e:
            print("getUpdates failed:", repr(e))
            time.sleep(5)
            continue
        for update in resp.get("result", []):
            offset = update["update_id"] + 1
            try:
                handle_update(update)
            except Exception as e:
                print("error handling update:", e)
        time.sleep(2)


if __name__ == "__main__":
    main()
