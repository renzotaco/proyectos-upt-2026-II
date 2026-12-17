#!/usr/bin/env bash
# Consulta de solo lectura. Requiere Azure CLI autenticada.
set -euo pipefail
az account show --query '{Suscripcion:name,Estado:state}' -o table
az vm list -d --query '[].{Nombre:name,Grupo:resourceGroup,Estado:powerState,Tamano:hardwareProfile.vmSize}' -o table
