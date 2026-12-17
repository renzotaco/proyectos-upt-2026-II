#!/usr/bin/env bash
# Solo diagnóstico; ejecutar en nodos Linux con el agente previamente instalado.
set -euo pipefail
printf 'Equipo: '; hostname
printf 'Fecha UTC: '; date -u '+%Y-%m-%dT%H:%M:%SZ'
printf 'Estado del servicio wazuh-agent:
'
systemctl is-active wazuh-agent || true
printf 'Últimas entradas del servicio:
'
journalctl -u wazuh-agent -n 15 --no-pager || true
