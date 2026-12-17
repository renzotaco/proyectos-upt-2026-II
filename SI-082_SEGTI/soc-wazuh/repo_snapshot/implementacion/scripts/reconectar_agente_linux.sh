#!/bin/bash
# Reapunta el agente Wazuh de esta VM (CLIENTE3-LINUX-ENDPOINT) hacia un
# manager en otra computadora (red puente/Bridged), y reinicia el servicio.
#
# Uso: sudo ./reconectar_agente_linux.sh <IP_DEL_SIEM>
# Ejemplo: sudo ./reconectar_agente_linux.sh 10.20.30.45

set -eu
NEW_IP="${1:?Uso: sudo ./reconectar_agente_linux.sh <IP_DEL_SIEM>}"
CONF="/var/ossec/etc/ossec.conf"

if [ ! -f "$CONF" ]; then
  echo "No se encontro $CONF. ¿Es esta la VM correcta (CLIENTE3-LINUX-ENDPOINT)?"
  exit 1
fi

echo "=== IP actual configurada en ossec.conf ==="
grep -A1 "<server>" "$CONF" | grep "<address>" || echo "(no se encontro <address> — revisar manualmente)"

cp "$CONF" "${CONF}.bak.$(date +%s)"
sed -i "s#<address>[^<]*</address>#<address>${NEW_IP}</address>#" "$CONF"

echo "=== IP nueva aplicada ==="
grep -A1 "<server>" "$CONF" | grep "<address>"

echo "=== Reiniciando wazuh-agent ==="
systemctl restart wazuh-agent
sleep 3
systemctl is-active wazuh-agent

echo
echo "=== Ultimas lineas de ossec.log (deberia mostrar 'Connected to the server') ==="
tail -n 15 /var/ossec/logs/ossec.log
