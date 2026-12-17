# Script de automatización SSH para despliegue/remediación en agentes Linux
# del laboratorio, sin herramientas de terceros (sshpass/plink) en el host Windows.
#
# IMPORTANTE (buena práctica de seguridad): las credenciales reales del
# laboratorio NO se incluyen en este repositorio público. Defínelas como
# variables de entorno antes de ejecutar el script:
#   $env:LAB_SSH_USER = "angel"
#   $env:LAB_SSH_PASS = "<clave real, solo en tu entorno local>"
#
# Uso: .\sshx-deploy.ps1 -target 172.30.105.150 -script .\mi_comando.sh

param([string]$target, [string]$script, [int]$port = 22)

if (-not $env:LAB_SSH_USER -or -not $env:LAB_SSH_PASS) {
    Write-Error "Define las variables de entorno LAB_SSH_USER y LAB_SSH_PASS antes de ejecutar este script."
    exit 1
}

$s = Split-Path $MyInvocation.MyCommand.Path
$askpassFile = "$s\_askpass_tmp.cmd"
"@echo $($env:LAB_SSH_PASS)" | Out-File -Encoding ascii -NoNewline:$false $askpassFile

$env:SSH_ASKPASS = $askpassFile
$env:SSH_ASKPASS_REQUIRE = "force"
$env:DISPLAY = "x"

$o = @("-o", "StrictHostKeyChecking=no", "-o", "UserKnownHostsFile=NUL", "-o", "LogLevel=ERROR")
$tmp = "$s\_job.sh"
$txt = ([IO.File]::ReadAllText($script)).TrimStart([char]0xFEFF) -replace "`r", ""
[IO.File]::WriteAllText($tmp, $txt, (New-Object Text.UTF8Encoding $false))

scp -P $port @o $tmp "$($env:LAB_SSH_USER)@${target}:/tmp/job.sh"
ssh -p $port @o "$($env:LAB_SSH_USER)@$target" "printf '%s\n' `"`$LAB_SSH_PASS_PLACEHOLDER`" | sudo -S -p '' bash /tmp/job.sh 2>&1; rm -f /tmp/job.sh"

Remove-Item $askpassFile -ErrorAction SilentlyContinue
