# Gustavo, arquitectura y despliegue en Azure

**04:00 a 07:00. Diapositivas 5 a 7.** Deja las pruebas a Oscar. Abre antes del saludo una vista filtrada del grupo RG-WAZUH-UPT y los anexos de redes. Oculta la cuenta, identificadores de suscripción y direcciones públicas. Mantén las vistas en modo consulta.

## 04:00 a 05:05. Sigue una ruta del diagrama

|Región y red|Máquina|Sistema|IP privada documentada|
|---|---|---|---|
|East US, VNET-WAZUH-UPT|WAZUH-CENTRAL|Linux, servicios centrales|10.60.10.4|
|East US|WAZUH-NODO01|Windows Server 2022|10.60.20.4|
|Central US, VNET-WAZUH-CENTRALUS|WAZUH-NODO02|Ubuntu 24.04|10.62.20.4|
|Central US|WAZUH-NODO03|AlmaLinux 9.9|10.62.20.5|
|Central US|WAZUH-NODO04|Windows 11 Pro|10.62.20.6|
|Mexico Central, vnet-mexicocentral-3|WAZUH-NODO05|Debian 12|10.63.20.4|

Empieza por el 05 y sigue su enlace hacia East US. Las redes remotas 10.63.0.0/16 y 10.62.0.0/16 cuentan con emparejamientos independientes con 10.60.0.0/16. No presupongas tránsito entre ambas. [Anexo 1](https://oscarsalas11.github.io/wazuh-siem-xdr-5-nodos-upt/evidencias/infraestructura-azure/01-ficha-de-wazuh-central.png) · [Anexo 53](https://oscarsalas11.github.io/wazuh-siem-xdr-5-nodos-upt/evidencias/infraestructura-azure/53-inventario-de-las-seis-maquinas-del-proyecto.png) · [Anexo 76](https://oscarsalas11.github.io/wazuh-siem-xdr-5-nodos-upt/evidencias/infraestructura-azure/76-subred-de-mexico-central.png)

## 05:05 a 06:05. Contrasta el diseño con Azure

1. Enseña en Máquinas virtuales la lista filtrada del proyecto. Si el portal tarda más de 10 s, usa el anexo 53 e indica que es histórico.
2. Señala los emparejamientos en Redes virtuales. Explica que la subred delimita direcciones y el NSG filtra tráfico en subred o interfaz. Un emparejamiento conectado no garantiza que la aplicación responda.
3. Compara los diagnósticos previos con los posteriores. En PowerShell del 01 se documentó `Test-NetConnection 10.60.10.4 -Port 1514` y la comprobación equivalente de 1515. Basta mostrar el resultado de referencia. No cambies reglas ni expongas puertos.

**Red y diagnóstico** [Anexo 16](https://oscarsalas11.github.io/wazuh-siem-xdr-5-nodos-upt/evidencias/agentes/nodo01-windows-server/16-comprobacion-privada-desde-powershell.png) · [Anexo 41](https://oscarsalas11.github.io/wazuh-siem-xdr-5-nodos-upt/evidencias/agentes/nodo02-ubuntu/41-diagnostico-de-ubuntu.png) · [Anexo 44](https://oscarsalas11.github.io/wazuh-siem-xdr-5-nodos-upt/evidencias/configuracion-redes/44-emparejamiento-con-central-us.png) · [Anexo 45](https://oscarsalas11.github.io/wazuh-siem-xdr-5-nodos-upt/evidencias/agentes/nodo02-ubuntu/45-instalacion-deb-en-ubuntu.png) · [Anexo 54](https://oscarsalas11.github.io/wazuh-siem-xdr-5-nodos-upt/evidencias/agentes/nodo05-debian/54-diagnostico-de-debian.png) · [Anexo 55](https://oscarsalas11.github.io/wazuh-siem-xdr-5-nodos-upt/evidencias/configuracion-redes/55-emparejamiento-con-mexico-central.png) · [Anexo 56](https://oscarsalas11.github.io/wazuh-siem-xdr-5-nodos-upt/evidencias/agentes/nodo05-debian/56-instalacion-verificada-en-debian.png)

## 06:05 a 07:00. Señala los componentes

El agente recopila, el Manager analiza y el Indexer conserva alertas para que Dashboard permita investigarlas. Distingue el registro por TCP 1515 de la comunicación por TCP 1514. El servidor 000 es local. Una caída de la VM central compromete las tres funciones. La distribución geográfica de los agentes no aporta redundancia a la central.

A las 06:50 vuelve al pase de diapositivas y di «Oscar, te dejo el Manager para que muestres las cinco pruebas». A las 07:00 cede el teclado. [Laboratorio y anexos](https://oscarsalas11.github.io/wazuh-siem-xdr-5-nodos-upt/laboratorio/#s20).
