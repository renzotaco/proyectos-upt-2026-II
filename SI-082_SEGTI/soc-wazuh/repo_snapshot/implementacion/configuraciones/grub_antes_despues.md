# /etc/default/grub — antes y después de la remediación

## Antes (configuración original de la imagen Debian cloud)

```
GRUB_CMDLINE_LINUX_DEFAULT=""
GRUB_CMDLINE_LINUX="console=tty0 console=ttyS0,115200 earlyprintk=ttyS0,115200 consoleblank=0"
```

## Después (aplicado por `implementacion/scripts/fix_estabilidad_siem.sh`)

```
GRUB_CMDLINE_LINUX_DEFAULT=quiet io_uring_disabled=1
GRUB_CMDLINE_LINUX="console=tty0 consoleblank=0"
```

Verificación del kernel en ejecución tras el cambio (`/proc/cmdline`):

```
BOOT_IMAGE=/boot/vmlinuz-6.12.121+deb13-cloud-amd64 root=PARTUUID=... ro
console=tty0 consoleblank=0 io_uring_disabled=1
```

Ver Anexo A (figuras 28, 29, 31, 41, 42) del informe principal para la
evidencia fotográfica de cada paso.
