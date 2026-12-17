# Integracion personalizada Wazuh -> Telegram
# ossec.conf:
#   <integration>
#     <name>custom-telegram</name>
#     <hook_url>https://api.telegram.org/bot<TOKEN>/sendMessage</hook_url>
#     <options>{"chat_id":"<CHAT_ID>"}</options>
#     <level>7</level>
#     <alert_format>json</alert_format>
#   </integration>
import json
import os
import sys

ERR_BAD_ARGUMENTS = 2
ERR_FILE_NOT_FOUND = 6
ERR_INVALID_JSON = 7

try:
    import requests
except Exception:
    print("No module 'requests' found. Install: pip install requests")
    sys.exit(1)

debug_enabled = False
pwd = os.path.dirname(os.path.dirname(os.path.realpath(__file__)))
LOG_FILE = f'{pwd}/logs/integrations.log'

ALERT_INDEX = 1
HOOK_URL_INDEX = 3


def main(args):
    global debug_enabled
    try:
        if len(args) >= 4:
            msg = '{0} {1} {2} {3} {4}'.format(
                args[1], args[2], args[3], args[4] if len(args) > 4 else '', args[5] if len(args) > 5 else ''
            )
            debug_enabled = len(args) > 4 and args[4] == 'debug'
        else:
            msg = '# ERROR: Wrong arguments'
            with open(LOG_FILE, 'a') as f:
                f.write(msg + '\n')
            sys.exit(ERR_BAD_ARGUMENTS)

        with open(LOG_FILE, 'a') as f:
            f.write(msg + '\n')

        process_args(args)
    except Exception as e:
        debug(str(e))
        raise


def process_args(args):
    debug('# Running custom-telegram script')
    alert_file_location = args[ALERT_INDEX]
    hook_url = args[HOOK_URL_INDEX]

    options_file_location = ''
    for idx in range(4, len(args)):
        if args[idx][-7:] == 'options':
            options_file_location = args[idx]
            break

    json_options = get_json_options(options_file_location)
    json_alert = get_json_alert(alert_file_location)

    chat_id = json_options.get('chat_id') if json_options else None
    if not chat_id:
        debug('# ERROR: chat_id not set in <options>')
        sys.exit(ERR_BAD_ARGUMENTS)

    msg = generate_msg(json_alert)
    send_msg(msg, hook_url, chat_id)


def debug(msg):
    if debug_enabled:
        print(msg)
        with open(LOG_FILE, 'a') as f:
            f.write(msg + '\n')


def generate_msg(alert):
    rule = alert.get('rule', {})
    level = rule.get('level', 0)
    agent = alert.get('agent', {})
    emoji = '\U0001F6A8' if level >= 10 else ('⚠️' if level >= 7 else 'ℹ️')
    lines = [
        f"{emoji} *Wazuh Alert* (nivel {level})",
        f"*Regla:* {rule.get('id','?')} - {rule.get('description','N/A')}",
        f"*Agente:* {agent.get('name','N/A')} ({agent.get('id','?')})",
        f"*Origen:* {alert.get('location','N/A')}",
    ]
    srcip = alert.get('data', {}).get('srcip')
    if srcip:
        lines.append(f"*IP origen:* {srcip}")
    full_log = alert.get('full_log')
    if full_log:
        trimmed = full_log if len(full_log) <= 300 else full_log[:300] + '...'
        lines.append(f"*Log:* `{trimmed}`")
    return '\n'.join(lines)


def send_msg(msg, hook_url, chat_id):
    payload = {'chat_id': chat_id, 'text': msg, 'parse_mode': 'Markdown'}
    try:
        res = requests.post(hook_url, json=payload, timeout=10)
        debug('# Telegram response: %s %s' % (res.status_code, res.text))
    except Exception as e:
        debug('# ERROR sending to Telegram: %s' % e)


def get_json_alert(file_location):
    try:
        with open(file_location) as f:
            return json.load(f)
    except FileNotFoundError:
        debug("# Alert file not found: %s" % file_location)
        sys.exit(ERR_FILE_NOT_FOUND)
    except json.decoder.JSONDecodeError as e:
        debug('# Invalid alert JSON: %s' % e)
        sys.exit(ERR_INVALID_JSON)


def get_json_options(file_location):
    if not file_location:
        return {}
    try:
        with open(file_location) as f:
            return json.load(f)
    except FileNotFoundError:
        debug("# Options file not found: %s" % file_location)
        return {}
    except Exception as e:
        debug('# Invalid options JSON: %s' % e)
        return {}


if __name__ == '__main__':
    main(sys.argv)
