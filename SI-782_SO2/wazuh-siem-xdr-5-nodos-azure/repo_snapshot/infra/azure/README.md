# Azure · Estado verificado al 12 de diciembre de 2026

[Laboratorio y pruebas](../../docs/laboratorios/LAB_WAZUH_5_NODOS.md)

## 4. Arquitectura y distribución

El plan de los manuales definía un servidor y cinco endpoints. En el despliegue se distribuyeron en tres regiones. El Agent recoge registros y cambios de archivos. El Manager analiza los eventos y aplica reglas. Filebeat transporta las alertas hacia el Indexer, que las almacena y permite consultarlas. El Dashboard permite filtrar y examinar cada resultado.

WAZUH-CENTRAL reúne los componentes de análisis, indexación y visualización. Los agentes se comunican con el Manager por la dirección privada 10.60.10.4. El identificador local 000 se excluye del total. El diagrama representa la conectividad documentada ([Figura 1](../../evidencias/infraestructura-azure/01-ficha-de-wazuh-central.png) · [Figura 44](../../evidencias/configuracion-redes/44-emparejamiento-con-central-us.png) · [Figura 55](../../evidencias/configuracion-redes/55-emparejamiento-con-mexico-central.png) · [Figura 53](../../evidencias/infraestructura-azure/53-inventario-de-las-seis-maquinas-del-proyecto.png)).

```text
East US · VNET-WAZUH-UPT
  NODO01 ── WAZUH-CENTRAL
                ├── Emparejamiento con Central US ── NODO02, NODO03, NODO04
                └── Emparejamiento con Mexico Central ── NODO05
```

## 5. Recursos de Azure

1. En Máquinas virtuales se identificaron las seis VM de RG-WAZUH-UPT en Azure for Students. Se contrastaron los inventarios anterior y posterior al alta del quinto nodo ([Figura 40](../../evidencias/infraestructura-azure/40-inventario-anterior-al-quinto-nodo.png) · [Figura 53](../../evidencias/infraestructura-azure/53-inventario-de-las-seis-maquinas-del-proyecto.png)).
2. En Propiedades se revisaron el tamaño D4s v4, los cuatro procesadores virtuales y los 16 GiB de la central. El apagado programado aparece habilitado en las propiedades documentadas de la central y del primer nodo ([Figura 1](../../evidencias/infraestructura-azure/01-ficha-de-wazuh-central.png) · [Figura 2](../../evidencias/infraestructura-azure/02-capacidad-y-apagado-programado.png) · [Figura 14](../../evidencias/agentes/nodo01-windows-server/14-edicion-de-windows-server.png)).
3. Se utilizaron interfaces de red, discos de sistema, redes virtuales y la función Ejecutar comando. La evidencia no cuantifica el coste de operación.

El grupo RG-WAZUH-UPT ya figura en las fichas. No se documentó la pantalla de alta del grupo ni su región administrativa. Para controlar el gasto, revisar cuotas antes de aprovisionar, programar el apagado, comprobar la desasignación al terminar y revisar discos, IP y tráfico interregional facturables. El presupuesto académico no acredita el gasto real.

## 6. Creación de máquinas virtuales

La secuencia se reconstruye desde las fichas resultantes. No se conserva cada página del asistente de creación.

1. Se identificó el grupo del proyecto y se comprobó la central Ubuntu en East US. La ficha de Azure muestra el recurso en ejecución ([Figura 1](../../evidencias/infraestructura-azure/01-ficha-de-wazuh-central.png) · [Figura 7](../../evidencias/instalacion-wazuh-central/07-recursos-del-servidor-y-respuesta-http.png)).
2. Se incorporó el primer servidor Windows en la misma región. La imagen de origen acredita Windows Server 2022. La advertencia inicial del agente de VM de Azure es independiente del estado de WazuhSvc ([Figura 13](../../evidencias/agentes/nodo01-windows-server/13-recurso-de-azure-del-nodo-01.png) · [Figura 14](../../evidencias/agentes/nodo01-windows-server/14-edicion-de-windows-server.png) · [Figura 21](../../evidencias/agentes/nodo01-windows-server/21-servicio-del-primer-nodo-en-ejecucion.png)).
3. Se incorporaron dos VM Linux y una Windows en Central US. La identificación dentro de los sistemas permitió distinguir Ubuntu de AlmaLinux ([Figura 40](../../evidencias/infraestructura-azure/40-inventario-anterior-al-quinto-nodo.png) · [Figura 41](../../evidencias/agentes/nodo02-ubuntu/41-diagnostico-de-ubuntu.png) · [Figura 42](../../evidencias/agentes/nodo03-almalinux/42-diagnostico-de-almalinux.png) · [Figura 47](../../evidencias/agentes/nodo04-windows11/47-instalacion-msi-en-windows.png)).
4. El último inventario incluye una VM Linux adicional en Mexico Central. La terminal identifica Debian 12 ([Figura 53](../../evidencias/infraestructura-azure/53-inventario-de-las-seis-maquinas-del-proyecto.png) · [Figura 54](../../evidencias/agentes/nodo05-debian/54-diagnostico-de-debian.png)). Se omiten opciones de autenticación, cuotas y parámetros de disco no demostrados.

En el inventario final ([Figura 53](../../evidencias/infraestructura-azure/53-inventario-de-las-seis-maquinas-del-proyecto.png)) se adoptaron tamaños distintos para la central y los endpoints. La central concentra cuatro servicios. Los tamaños reflejan la selección observada, sin pruebas comparativas de rendimiento.

| VM | Tamaño |
|---|---|
| CENTRAL | Standard_D4s_v4 |
| 01 | Standard_D2as_v4 |
| 02 y 03 | Standard_D2s_v4 |
| 04 | Standard_D2_v4 |
| 05 | Standard_B2ats_v2 |

En la revisión de 004 se eligió un SSD estándar de 128 GiB y subnet-nodos sin NSG propio de NIC ([Figura 75](../../evidencias/infraestructura-azure/75-disco-y-red-del-nodo-04.png)). En 005 se seleccionó 10.63.20.0/24 con NSG básico y sin puertos públicos entrantes en el formulario ([Figura 76](../../evidencias/infraestructura-azure/76-subred-de-mexico-central.png)). Verificar las reglas efectivas antes de reproducir estas opciones. No se extrapolan los discos a las demás VM.

## 7. Redes, subredes y grupos de seguridad

1. Se contrastaron la red VNET-WAZUH-UPT (10.60.0.0/16), la subred de la central y subnet-nodos. El primer nodo usó 10.60.20.4. La prueba de PowerShell mostró comunicación con 10.60.10.4 ([Figura 1](../../evidencias/infraestructura-azure/01-ficha-de-wazuh-central.png) · [Figura 13](../../evidencias/agentes/nodo01-windows-server/13-recurso-de-azure-del-nodo-01.png) · [Figura 16](../../evidencias/agentes/nodo01-windows-server/16-comprobacion-privada-desde-powershell.png)).
2. En VNET-WAZUH-CENTRALUS (10.62.0.0/16), los nodos 02 a 04 usaron 10.62.20.4, .5 y .6. En vnet-mexicocentral-3 (10.63.0.0/16), el nodo 05 usó 10.63.20.4. Se comprobaron los extremos desde cada máquina ([Figura 41](../../evidencias/agentes/nodo02-ubuntu/41-diagnostico-de-ubuntu.png) · [Figura 42](../../evidencias/agentes/nodo03-almalinux/42-diagnostico-de-almalinux.png) · [Figura 43](../../evidencias/agentes/nodo04-windows11/43-diagnostico-tcp-del-nodo-04.png) · [Figura 54](../../evidencias/agentes/nodo05-debian/54-diagnostico-de-debian.png)).
3. Para valorar los grupos de seguridad de red (NSG) se distinguió la prueba de alcance de la auditoría de reglas. Los resultados TCP no revelan la prioridad, origen ni asociación de cada regla. No existe exportación suficiente para certificar las reglas efectivas o el aislamiento público.

## 8. Conectividad interregional

1. Se registraron los fallos en ambos puertos antes de intervenir. La respuesta HTTP del repositorio en Ubuntu y Debian permitió separar la descarga del acceso al Manager ([Figura 41](../../evidencias/agentes/nodo02-ubuntu/41-diagnostico-de-ubuntu.png) · [Figura 54](../../evidencias/agentes/nodo05-debian/54-diagnostico-de-debian.png)).
2. En Azure → Redes virtuales → Emparejamientos se eligió la red de la central como destino de cada enlace regional. Se autorizó acceso bidireccional. Central US muestra Connected. La vista de México aún está vacía. Su conectividad posterior se comprueba en la figura 56 ([Figura 44](../../evidencias/configuracion-redes/44-emparejamiento-con-central-us.png) · [Figura 55](../../evidencias/configuracion-redes/55-emparejamiento-con-mexico-central.png)).
3. Se repitió la prueba desde los cuatro equipos. El puerto 1515 correspondió al registro y el 1514 a la comunicación. Ambos respondieron en las salidas posteriores ([Figura 45](../../evidencias/agentes/nodo02-ubuntu/45-instalacion-deb-en-ubuntu.png) · [Figura 46](../../evidencias/agentes/nodo03-almalinux/46-instalacion-rpm-en-almalinux.png) · [Figura 47](../../evidencias/agentes/nodo04-windows11/47-instalacion-msi-en-windows.png) · [Figura 56](../../evidencias/agentes/nodo05-debian/56-instalacion-verificada-en-debian.png)).

## Plan previo conservado

### Infraestructura prevista

No se han desplegado aquí recursos mediante automatización. Este directorio registra decisiones y recomendaciones antes de iniciar las seis VMs.

1. Verificar suscripción, cuota y saldo.
2. Definir grupo de recursos, red virtual, subred de gestión y subred de endpoints.
3. Instalar Wazuh central en una VM Linux y validar acceso HTTPS privado.
4. Crear cinco nodos, instalar agentes y registrar evidencias.
5. Desasignar VMs y revisar recursos facturables al terminar.

**Seguridad:** no subir archivos `.pem`, `.env`, credenciales, direcciones internas sensibles ni capturas de sesiones autenticadas.

**Fuentes:** https://learn.microsoft.com/azure/virtual-machines/ y https://documentation.wazuh.com/current/quickstart.html
