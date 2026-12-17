#!/bin/bash
# Script de remediación de estabilidad del servidor SIEM-WAZUH-POC.
#
# Contexto: durante el arranque del módulo wazuh-indexer (OpenSearch/JVM),
# el servidor sufría bloqueos del kernel (rcu_preempt self-detected stall,
# NMI watchdog panics) bajo VirtualBox. El diagnóstico (ver Anexo A del
# informe principal) identificó dos causas que se corrigen aquí:
#   1. Un reloj de hardware inestable bajo VirtualBox (mitigado con HPET,
#      aplicado desde la configuración de la VM, no desde este script).
#   2. Logging verboso del kernel hacia una consola serie lenta (ttyS0,
#      115200 baudios), que agravaba los bloqueos bajo carga.
#
# Ejecutar como root en el servidor SIEM.
set -e

GRUB_FILE=/etc/default/grub

# 1) Deshabilitar io_uring (reduce la carga de interrupciones observada
#    durante el arranque del indexador).
if ! grep -q "io_uring_disabled=1" "$GRUB_FILE"; then
    echo 'GRUB_CMDLINE_LINUX_DEFAULT=quiet io_uring_disabled=1' >> "$GRUB_FILE"
fi

# 2) Eliminar la consola serie (ttyS0) del cmdline del kernel, dejando
#    únicamente la consola de video (tty0), mucho más rápida de escribir.
sed -i 's/console=ttyS0,115200 earlyprintk=ttyS0,115200 //g' "$GRUB_FILE"

update-grub

echo "Listo. Reinicia el servidor (reboot) para aplicar los cambios."
