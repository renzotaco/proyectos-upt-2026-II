# Guía del prototipo de red en Cisco Packet Tracer

Objetivo: demostrar que el diseño de red del documento técnico funciona. Se simulan las VLAN, el enrutamiento entre ellas, el DHCP con relay, el DNS, un sitio web y las reglas del firewall (con listas de acceso).
Tiempo estimado: 30 a 40 minutos.

---

## 0. Instalar Packet Tracer

1. Entra a https://www.netacad.com con tu cuenta (es gratuita) y descarga **Cisco Packet Tracer 8.2** para Windows.
2. Instálalo e inicia sesión con la misma cuenta.

---

## 1. Equipos que debes colocar

Arrastra estos equipos desde la parte inferior de Packet Tracer y cámbiales el nombre (clic en el equipo → pestaña **Config** → **Display Name**).

| Nombre | Equipo en Packet Tracer | Puerto del switch | VLAN |
|---|---|---|---|
| SW-CORE | Switches multicapa → **3560-24PS** | — | — |
| SRV-DC | End Devices → **Server** | Fa0/1 | 10 |
| NODO1 | Server | Fa0/2 | 10 |
| NODO2 | Server | Fa0/3 | 10 |
| NODO3 | Server | Fa0/4 | 10 |
| NODO4 | Server | Fa0/5 | 10 |
| NODO5 | Server | Fa0/6 | 10 |
| NODO6 | Server | Fa0/7 | 10 |
| SRV-STORAGE | Server | Fa0/8 | 40 |
| PC-RENTAS | End Devices → **PC** | Fa0/11 | 20 |
| PC-TRAMITE | PC | Fa0/12 | 20 |
| PC-ADMIN | PC | Fa0/15 | 50 |
| IMPRESORA | End Devices → **Printer** | Fa0/18 | 60 |

**Cables:** usa el cable **Copper Straight-Through** (línea negra continua). Conecta el puerto **FastEthernet0** de cada equipo al puerto del switch indicado en la tabla.

---

## 2. Configurar el switch SW-CORE

Clic en SW-CORE → pestaña **CLI** → presiona Enter → **copia y pega todo este bloque**:

```
enable
configure terminal
hostname SW-CORE
vlan 10
 name SERVIDORES
vlan 20
 name USUARIOS
vlan 30
 name HEARTBEAT
vlan 40
 name ISCSI
vlan 50
 name GESTION
vlan 60
 name IMPRESORAS
exit
interface range fastEthernet0/1 - 7
 switchport mode access
 switchport access vlan 10
exit
interface fastEthernet0/8
 switchport mode access
 switchport access vlan 40
exit
interface range fastEthernet0/11 - 12
 switchport mode access
 switchport access vlan 20
exit
interface fastEthernet0/15
 switchport mode access
 switchport access vlan 50
exit
interface fastEthernet0/18
 switchport mode access
 switchport access vlan 60
exit
ip routing
interface vlan 10
 ip address 172.30.10.1 255.255.255.0
 no shutdown
exit
interface vlan 20
 ip address 172.30.20.1 255.255.254.0
 ip helper-address 172.30.10.15
 no shutdown
exit
interface vlan 50
 ip address 172.30.50.1 255.255.255.0
 no shutdown
exit
interface vlan 60
 ip address 172.30.60.1 255.255.255.0
 no shutdown
exit
ip access-list extended USUARIOS-IN
 permit udp any any eq bootps
 permit udp 172.30.20.0 0.0.1.255 host 172.30.10.10 eq domain
 permit tcp 172.30.20.0 0.0.1.255 host 172.30.10.11 eq 445
 permit tcp 172.30.20.0 0.0.1.255 host 172.30.10.12 eq www
 permit tcp 172.30.20.0 0.0.1.255 host 172.30.10.14 eq www
 permit icmp 172.30.20.0 0.0.1.255 172.30.10.0 0.0.0.255 echo
 deny ip any 172.30.30.0 0.0.0.255
 deny ip any 172.30.40.0 0.0.0.255
 deny ip any 172.30.50.0 0.0.0.255
 deny ip any 172.30.60.0 0.0.0.255
 deny ip any any
exit
interface vlan 20
 ip access-group USUARIOS-IN in
exit
end
write memory
```

Qué hace cada parte:
- Crea las **6 VLAN** del diseño.
- Asigna cada puerto a su VLAN.
- Activa el **enrutamiento entre VLAN** (gateway .1 de cada red).
- **VLAN 30 y 40 no tienen gateway**: nadie puede llegar a ellas desde otra red (igual que en el diseño).
- `ip helper-address` reenvía el DHCP de los usuarios a NODO5, el **relay DHCP** del diseño.
- La lista **USUARIOS-IN** reproduce las reglas del firewall: los usuarios solo llegan a DNS, archivos y web, y se bloquea el acceso a latido, iSCSI, gestión e impresoras.

---

## 3. Configurar los servidores

En cada servidor: clic → **Desktop** → **IP Configuration** → elige **Static** y escribe:

| Servidor | IP Address | Subnet Mask | Default Gateway | DNS Server |
|---|---|---|---|---|
| SRV-DC | 172.30.10.10 | 255.255.255.0 | 172.30.10.1 | 172.30.10.10 |
| NODO1 | 172.30.10.11 | 255.255.255.0 | 172.30.10.1 | 172.30.10.10 |
| NODO2 | 172.30.10.12 | 255.255.255.0 | 172.30.10.1 | 172.30.10.10 |
| NODO3 | 172.30.10.13 | 255.255.255.0 | 172.30.10.1 | 172.30.10.10 |
| NODO4 | 172.30.10.14 | 255.255.255.0 | 172.30.10.1 | 172.30.10.10 |
| NODO5 | 172.30.10.15 | 255.255.255.0 | 172.30.10.1 | 172.30.10.10 |
| NODO6 | 172.30.10.16 | 255.255.255.0 | 172.30.10.1 | 172.30.10.10 |
| SRV-STORAGE | 172.30.40.10 | 255.255.255.0 | *(vacío)* | *(vacío)* |

### Servicios

**SRV-DC → Services → DNS:** pon **DNS Service: On** y agrega estos registros (Type **A Record**, botón **Add**):

| Name | Address |
|---|---|
| archivos.muni.local | 172.30.10.11 |
| tramite.muni.local | 172.30.10.12 |
| intranet.muni.local | 172.30.10.14 |

**NODO5 → Services → DHCP:** con **Service: On**, llena estos datos y pulsa **Add**:

| Campo | Valor |
|---|---|
| Pool Name | VLAN20-USUARIOS |
| Default Gateway | 172.30.20.1 |
| DNS Server | 172.30.10.10 |
| Start IP Address | 172.30.20.50 |
| Subnet Mask | 255.255.254.0 |
| Maximum Number of Users | 400 |

**NODO2 → Services → HTTP:** deja HTTP en **On**. Edita **index.html** (botón *edit*) y cambia el texto por:
`<h1>Sistema de Trámite Documentario</h1><p>Municipalidad X - Servicio en NODO2</p>`

**NODO4 → Services → HTTP:** igual, con el texto:
`<h1>Intranet institucional</h1><p>Municipalidad X - Servicio en NODO4</p>`

---

## 4. Configurar PCs e impresora

| Equipo | Configuración (Desktop → IP Configuration) |
|---|---|
| PC-RENTAS | Elige **DHCP** (debe recibir 172.30.20.50 o similar) |
| PC-TRAMITE | Elige **DHCP** |
| PC-ADMIN | Static: 172.30.50.20 / 255.255.255.0 / gateway 172.30.50.1 / DNS 172.30.10.10 |
| IMPRESORA | Config → FastEthernet0: 172.30.60.50 / 255.255.255.0; Config → Settings: gateway 172.30.60.1 |

> Si una PC no recibe IP por DHCP, espera 20 segundos y vuelve a seleccionar **DHCP**.

---

## 5. Pruebas y capturas (esto va al Anexo B)

Toma una captura de pantalla de cada paso (tecla **Windows + Shift + S**) y guárdala con el nombre indicado.

| # | Qué hacer | Resultado esperado | Nombre del archivo |
|---|---|---|---|
| 1 | Vista general de la topología, con todos los equipos y cables en verde | Topología completa | `01_topologia.png` |
| 2 | SW-CORE → CLI: `show vlan brief` | Las 6 VLAN con sus puertos | `02_vlan.png` |
| 3 | SW-CORE → CLI: `show ip interface brief` | Vlan10, 20, 50 y 60 en **up/up** | `03_interfaces.png` |
| 4 | PC-RENTAS → Desktop → Command Prompt: `ipconfig /all` | IP 172.30.20.x recibida por DHCP desde NODO5 | `04_dhcp.png` |
| 5 | PC-RENTAS → Command Prompt: `ping 172.30.10.11` | **Respuestas** (usuario llega al servidor de archivos) | `05_ping_permitido.png` |
| 6 | PC-RENTAS → Desktop → **Web Browser**: `http://tramite.muni.local` | Se abre la página del trámite (DNS + web funcionan) | `06_web_tramite.png` |
| 7 | PC-RENTAS → Command Prompt: `ping 172.30.50.20` | **Falla** (el firewall bloquea la red de gestión) | `07_bloqueo_gestion.png` |
| 8 | PC-RENTAS → Command Prompt: `ping 172.30.40.10` | **Falla** (la red iSCSI no es alcanzable) | `08_bloqueo_iscsi.png` |
| 9 | PC-ADMIN → Command Prompt: `ping 172.30.10.11` | **Respuestas** (el administrador sí llega) | `09_admin_permitido.png` |
| 10 | SW-CORE → CLI: `show access-lists` | La lista USUARIOS-IN con coincidencias (*matches*) en permitidos y denegados | `10_acl.png` |

Al final guarda el archivo de Packet Tracer como **`Prototipo_Red_Cluster.pkt`**.

Pon las 10 capturas y el archivo `.pkt` en esta misma carpeta (`Prototipo_PacketTracer`) y avisa: se insertan en el Anexo B del documento y en la diapositiva 11.

---

## Qué demuestra el prototipo (equivalencias con el diseño)

| Diseño (documento) | Prototipo (Packet Tracer) |
|---|---|
| Switch capa 3 con 6 VLAN | 3560-24PS con las 6 VLAN y enrutamiento |
| Gateway .1 de cada VLAN | Interfaces Vlan10, 20, 50 y 60 |
| Latido e iSCSI sin gateway | VLAN 30 y 40 sin interfaz de enrutamiento |
| Relay DHCP hacia NODO5 | `ip helper-address 172.30.10.15` |
| Reglas del firewall pfSense (Tabla 13) | Lista de acceso USUARIOS-IN |
| DNS en SRV-DC | Servicio DNS del servidor SRV-DC |
| Trámite e intranet en IIS | Servicio HTTP en NODO2 y NODO4 |

El clúster de Windows (conmutación por error) no se puede simular en Packet Tracer; se valida en la Unidad III con VirtualBox.
