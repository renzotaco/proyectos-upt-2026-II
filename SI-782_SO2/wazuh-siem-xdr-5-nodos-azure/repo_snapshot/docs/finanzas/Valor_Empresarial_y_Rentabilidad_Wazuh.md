# Aporte empresarial, costos y rentabilidad de Wazuh SIEM/XDR

Universidad Privada de Tacna · Sistemas Operativos II · 12 de diciembre de 2026

## ¿Por qué debería invertir una empresa en nuestra solución Wazuh?

**Simulación económica con fines académicos. No representa ahorros efectivamente obtenidos por una empresa.**

### Recomendación de gerencia

Autorizaría un piloto de 30 días con medición previa. La agencia necesita saber si alguien intentó entrar a sus servidores o cambió un archivo de reservas. El equipo UPT comprobó que cinco máquinas diferentes enviaron eventos a una central. La agencia aprovecharía sus equipos actuales. Invertiría USD 800 y pagaría USD 269.76 mensuales. Si libera 22 horas al mes y evita en promedio USD 360 anuales de interrupciones, recuperaría la inversión en el mes 34. Sin ese segundo beneficio, la operación costaría más que el tiempo liberado. Antes de contratar, exigiría responsables para las alertas, una prueba de restauración y mediciones de ahorro.

### Empresa de estudio

**Rutas del Caplina** es una agencia ficticia de turismo de Tacna con 32 trabajadores, 17 computadoras Windows y tres servidores existentes para reservas, archivos y facturación. Opera dos oficinas con enlace privado y salida a Azure ya disponible. Trabaja con itinerarios, documentos de identidad, comprobantes y datos de contacto. Una caída en horario de venta puede provocar cancelaciones y gastos de reprogramación.

La gerencia admite hasta USD 1,000 de instalación y USD 300 mensuales, límites hipotéticos de planificación. El presupuesto base cabe en ambos. Son necesarios un técnico responsable y tiempo para investigar los avisos. Una guardia permanente, continuidad geográfica y conectividad privada nueva exigirían otra cotización.

### Defensa oral en 30 segundos

«Una agencia puede perder reservas mientras busca el origen de un fallo en varios equipos. Integramos cinco sistemas con Wazuh y demostramos que se pueden rastrear accesos rechazados y cambios de archivos. La propuesta cuesta 800 dólares al inicio y unos 270 al mes. El retorno depende del tiempo recuperado. Por eso proponemos medirlo antes de contratar».

## Del problema operativo a la evidencia

Sin una consola común, cada investigación exige reunir registros locales, identificar el equipo y contrastar su reloj. Si falta una fuente, una pantalla sin alertas puede dar una falsa impresión de normalidad. La siguiente matriz distingue las pruebas ejecutadas del uso empresarial propuesto.

| Necesidad empresarial|Función y prueba|Evidencia|Decisión que permite |
| ---|---|---|--- |
| Registros dispersos y equipos sin reportar|PR-01. Manager y Dashboard, cinco activos|[Anexo 58](https://oscarsalas11.github.io/wazuh-siem-xdr-5-nodos-upt/evidencias/pruebas/PR-01/58-cinco-agentes-activos-en-el-manager.png) y [Anexo 79](https://oscarsalas11.github.io/wazuh-siem-xdr-5-nodos-upt/evidencias/pruebas/PR-01/79-identidades-y-versiones-del-grupo.png)|Contrastar inventario y cobertura antes de investigar |
| Accesos SSH desconocidos|PR-02. Regla 5710, nivel 5|[Anexo 81](https://oscarsalas11.github.io/wazuh-siem-xdr-5-nodos-upt/evidencias/pruebas/PR-02/81-clasificacion-ssh-en-threat-hunting.png)|Revisar cuenta y origen. Falta medir el objetivo de menos de 5 s |
| Acceso remoto a Windows|PR-03. Evento 4625, regla 60122 de nivel 5|[Anexo 82](https://oscarsalas11.github.io/wazuh-siem-xdr-5-nodos-upt/evidencias/pruebas/PR-03/82-credenciales-ficticias-rechazadas.png) y [Anexo 84](https://oscarsalas11.github.io/wazuh-siem-xdr-5-nodos-upt/evidencias/pruebas/PR-03/84-tipo-de-inicio-de-sesion-y-canal.png)|Cruzar rechazo del cliente y cuenta. El tipo 3 por sí solo indica red |
| Alteración de archivos|PR-04. FIM, regla 550 de nivel 7|[Anexo 87](https://oscarsalas11.github.io/wazuh-siem-xdr-5-nodos-upt/evidencias/pruebas/PR-04/87-cambio-de-integridad-en-tiempo-real.png)|Comparar la ruta modificada con los cambios autorizados |
| Directivas débiles|PR-05. Evaluación SCA|[Anexo 88](https://oscarsalas11.github.io/wazuh-siem-xdr-5-nodos-upt/evidencias/pruebas/PR-05/88-evaluacion-cis-de-ubuntu.png) y [Anexo 39](https://oscarsalas11.github.io/wazuh-siem-xdr-5-nodos-upt/evidencias/pruebas/PR-05/39-reevaluacion-del-control-27003.png)|Asignar correcciones y repetir el control |
| Paquetes pendientes|PR-05. Inventario por severidad|[Anexo 89](https://oscarsalas11.github.io/wazuh-siem-xdr-5-nodos-upt/evidencias/pruebas/PR-05/89-distribucion-por-severidad.png) y [Anexo 91](https://oscarsalas11.github.io/wazuh-siem-xdr-5-nodos-upt/evidencias/pruebas/PR-05/91-identificador-y-paquete-del-kernel.png)|Contrastar versión y aviso del fabricante |
| Revisión manual y auditorías|PR-01 a 05. Filtros y bitácora|[Registro de pruebas](https://oscarsalas11.github.io/wazuh-siem-xdr-5-nodos-upt/evidencias/bitacora.csv)|Preparar un expediente por equipo y reducir búsquedas repetidas |

### El aporte diferencial

Wazuh aporta el agente, el análisis de reglas, la indexación, el Dashboard, FIM, SCA y la correlación de vulnerabilidades. El equipo eligió cómo conectarlos. Desplegó la central en East US con Windows Server 2022 en la misma región, Ubuntu, AlmaLinux y Windows 11 en Central US, y Debian en Mexico Central. Contrastó el registro por 1515 y la comunicación por 1514 con las identidades 001 a 005 de la versión 4.14.11.

El valor transferible consiste en seleccionar archivos críticos, resolver la conexión privada, distinguir mensajes sintéticos de ensayos reales y dejar una prueba de aceptación con evidencia. La guía facilita repetir esas decisiones. Faltan la invocación exacta del túnel y la vista final del emparejamiento mexicano. La conectividad posterior consta en el [anexo 56](https://oscarsalas11.github.io/wazuh-siem-xdr-5-nodos-upt/evidencias/agentes/nodo05-debian/56-instalacion-verificada-en-debian.png). Ninguna de estas alertas acredita bloqueo automático.

## Alternativas para una pyme peruana

| Alternativa|Licencia y unidad de cobro|Infraestructura y operación|Cuándo conviene y qué exige |
| ---|---|---|--- |
| Wazuh sin adaptar|Código abierto. Sin pago por agente autogestionado|Central, almacenamiento, actualizaciones y soporte propios|Evaluación inicial. Falta seleccionar rutas, comprobar cobertura y asignar responsables |
| Implementación UPT|Mismo software. Se valoran ingeniería y soporte|Una central Linux y cinco agentes. Complejidad media por redes y SO|Entorno mixto con técnico local. Control de datos y evidencia reproducible. Central única |
| Wazuh Cloud|SaaS según capacidad, agentes y retención. Cotizar|Central administrada, menor carga de plataforma. El cliente atiende alertas|Equipo reducido. Revisar jurisdicción, retención, límites y soporte contratado |
| Microsoft Sentinel|Comercial por GB y niveles de compromiso|Servicio Azure, conectores y consultas. Retención y automatización pueden sumar cargos|Empresa con Microsoft 365 y personal KQL. Dimensionar la ingesta antes de contratar |
| Splunk Enterprise Security|Comercial por carga o ingesta. Oferta a medida|Cloud o infraestructura propia. Requiere normalización, SPL y especialistas|SOC con muchas fuentes. Amplia correlación, mayor esfuerzo de integración |
| Elastic Security|Autogestión por niveles o servicio por consumo|Servidor sin gestión directa en Serverless. Configurar agentes, reglas y retención|Empresa usuaria de Elastic. Escala por datos, funciones según plan |
| Security Onion|Distribución gratuita con componentes ELv2. Pro y soporte opcionales|Sensores, almacenamiento y visibilidad de red. Instalación exigente|Equipos que investigan tráfico. Crece por sensores, tráfico y retención |

### Cómo comparar ofertas

Solicitar una oferta para 20 agentes con igual volumen diario, retención, soporte, recuperación y región. Medir primero los GB diarios. Una tarifa por GB y una mensualidad por agente solo son comparables tras normalizar esas variables. Elastic publica precios iniciales por nivel. Splunk solicita cotización. Azure usa región y consumo. Las condiciones definitivas dependen del contrato.

La complejidad y el perfil recomendado son juicios del análisis académico. El laboratorio solo ensayó Wazuh autogestionado. Las fuentes oficiales de cada alternativa se enumeran al final.

## Cobertura técnica y elección de plataforma

| Producto|Fuentes y detección|Integridad de archivos|Configuración y vulnerabilidades |
| ---|---|---|--- |
| Wazuh local, UPT y Cloud|Agentes Windows, Linux y macOS. Reglas del Manager|FIM configurable por ruta|SCA e inventario de paquetes. Verificar compatibilidad de cada política |
| Sentinel|Registros Windows y Linux, conectores y analítica|Incorporar telemetría de integridad|Integrar Defender u otras fuentes. Revisar licencias |
| Splunk ES|Forwarders, Windows, Linux y correlación|Ingerir auditoría de archivos|Normalizar resultados de escáneres y controles externos |
| Elastic|Elastic Agent en sistemas admitidos, reglas y búsquedas|Integración FIM en Windows, Linux y macOS|Postura y hallazgos según integración, plataforma y plan |
| Security Onion|Central Linux, sensores de red y telemetría de host|Validar política del agente de host|Complementar con evaluaciones del sistema y escáner de paquetes |

### Decisión de arquitectura

Para una pyme con personal Linux y equipos ya conectados, la opción autogestionada facilita controlar rutas, almacenamiento y costos. El equipo deberá actualizar la central y verificar copias. Si faltan esas horas, cotizar Wazuh Cloud y contrastar la oferta con el costo interno. Un servicio administrado no garantiza atención humana de cada alerta.

Cuando predomina Microsoft y ya se pagan conectores o servicios complementarios, evaluar Sentinel. Una organización con búsquedas y personal de Splunk o Elastic puede ahorrar formación al conservar ese ecosistema. Si la prioridad es reconstruir tráfico, evaluar sensores de Security Onion. Su referencia para una instalación independiente es 4 núcleos, 24 GB de RAM y 200 GB de disco.

### Escala y continuidad

Wazuh orienta a 4 vCPU, 8 GiB y 50 GB para 1 a 25 agentes en su guía rápida. La central propuesta tiene 4 vCPU y 16 GiB. Antes de ampliar, medir eventos por segundo, crecimiento diario del índice, retención y tiempos de consulta. Más carga puede exigir separar servicios y distribuir índices. Tres regiones de origen no proporcionan alta disponibilidad a una central única.

## Modelo A. ¿Cuánto cuesta reproducir el laboratorio?

El [documento económico anterior](https://oscarsalas11.github.io/wazuh-siem-xdr-5-nodos-upt/docs/pdf/06_Factibilidad_Flujo_Caja.pdf) plantea rubros sin una oferta definitiva. Este análisis conserva esa planificación y aplica precios públicos a los tamaños observados. No se dispone de factura, tiempo real de encendido ni saldo de créditos.

| Equipo y región|Tamaño y tarifa de referencia|USD/h|730 h USD |
| ---|---|---|--- |
| Central, East US|D4s v4 Linux|0.1920|140.16 |
| 01, East US|D2as v4 Windows|0.1880|137.24 |
| 02, Central US|D2s v4 Linux|0.1080|78.84 |
| 03, Central US|D2s v4 Linux|0.1080|78.84 |
| 04, Central US|D2 v4 Windows de referencia|0.2000|146.00 |
| 05, Mexico Central|B2ats v2 Linux|0.0103|7.52 |
| Cómputo|Seis máquinas|0.8063|588.60 |
| Discos de referencia|5 × 9.60 y 1 × 10.56|Mensual|58.56 |
| Subtotal modelado|Cómputo y discos|Mensual|647.16 |

**Referencia anual de cómputo y discos: USD 7,765.91 o S/ 26,994.30.** Con 80 horas por VM y discos conservados todo el mes, el subtotal baja a USD 123.06. La diferencia potencial requiere desasignar los recursos fuera del horario de práctica.

### Qué cubre la tarifa

Microsoft Azure Retail Prices API, 12 de diciembre de 2026. Se filtró por armRegionName, armSkuName, Virtual Machines y Consumption en USD, excluyendo Spot y Low Priority. Para discos se usó E10 LRS Disk. Se modelan seis discos Standard SSD de 128 GiB por comparabilidad. El asistente de 004 muestra esa capacidad. No se certifica que todos tuvieran ese nivel.

La tarifa Windows del 004 aproxima el costo de cómputo. Hay que verificar derechos de Windows 11 y precios de la suscripción antes de contratar. Se excluyen IP públicas, transferencias, transacciones de disco, copias, imágenes de pago, impuestos y trabajo académico sin medición. No se restan créditos estudiantiles. El cálculo anual conserva cuatro decimales en las tarifas.

## Modelo B. Cotización empresarial indicativa

Una central Linux en East US con agentes en 20 equipos existentes. Importes antes de impuestos, sin compra de estaciones ni licencias de sus sistemas actuales. Conversión de referencia de S/ 3.476 por USD, venta interbancaria BCRP del 10/12/2026, redondeada a tres decimales.

| Concepto|Base de cálculo|USD / PEN |
| ---|---|--- |
| Diagnóstico y diseño|6 h × USD 25|150.00 / 521.40 |
| Instalación central y red|8 h × USD 25|200.00 / 695.20 |
| Agentes y pruebas|12 h × USD 25|300.00 / 1,042.80 |
| Capacitación y documentación|3 h + 3 h a USD 25|150.00 / 521.40 |
| Inversión inicial|32 horas|800.00 / 2,780.80 |
| VM central por mes|730 h × 0.192|140.16 / 487.20 |
| Disco E10 LRS|128 GiB en East US|9.60 / 33.37 |
| Copias y restauración|Reserva mensual|10.00 / 34.76 |
| Tráfico y conexión privada|Reserva sobre enlace existente|10.00 / 34.76 |
| Mantenimiento y soporte|4 h × USD 20|80.00 / 278.08 |
| Administración por equipo|20 × USD 1|20.00 / 69.52 |
| Software autogestionado|Sin suscripción comercial|0.00 / 0.00 |
| Operación mensual|Una central y 20 equipos|269.76 / 937.69 |
| Operación anual|12 meses|3,237.12 / 11,252.23 |
| Primer año con instalación|Inversión + operación|4,037.12 / 14,033.03 |

El precio de ingeniería es un supuesto de oferta. Las cuatro horas mensuales se reparten en dos de revisión de alertas, una de actualizaciones y una de soporte y revisión de copias. El cargo por equipo remunera el seguimiento de cobertura. El cliente sigue atendiendo los avisos diarios. El enlace privado ya existe. Las reservas de USD 10 por tráfico y USD 10 por copias deben contrastarse con volumen y retención.

**Extraordinarios.** Una recuperación asistida de 8 h a USD 25 supondría USD 200 (S/ 695.20). Se excluye del TCO ordinario porque no se conoce la frecuencia. Si se produce una vez en tres años, el neto base de ese periodo se vuelve negativo.

## De las horas liberadas al retorno económico

### Comparación mensual del caso base

| Actividad|Sin central|Con la propuesta|Diferencia |
| ---|---|---|--- |
| Revisión de registros|24 h|10 h|14 h |
| Preparación de reportes|8 h|4 h|4 h |
| Investigación rutinaria|8 h|4 h|4 h |
| Tiempo interno|40 h|18 h|22 h |
| Valor a USD 12/h|480.00|216.00|264.00 |
| Pérdida esperada mensual|90.00|60.00|30.00 |
| Servicio e infraestructura|0.00|269.76|−269.76 |
| Costo económico total|570.00|545.76|24.24 |

1. **Tiempo.** El supuesto inicial equivale a dos horas diarias en 20 jornadas. Se proyectan 22 horas liberadas al mes, valoradas a USD 12 de costo cargado. Representan capacidad reasignable. Solo liberan efectivo si sustituyen gasto real, por ejemplo horas extraordinarias.
2. **Interrupción.** Modelo de cero o un incidente relevante por año, con probabilidad hipotética de 50 %. Se perderían USD 360 de contribución por hora (seis reservas irrecuperables de USD 60 de margen). Una parada de seis horas cuesta USD 2,160. Se ensaya una duración de cuatro horas si el técnico responde antes. Valor esperado evitado = 0.5 × 2 × 360 = USD 360 al año. No se incluyen sueldos ni se reduce la frecuencia.
3. **Beneficio.** USD 264 × 12 + USD 360 = USD 3,528 al año. Otros beneficios monetizados se fijan en cero. La trazabilidad de auditoría y la priorización de parches se dejan sin precio. No hubo ahorro empresarial medido.
4. **Saldo.** USD 294 − 269.76 = USD 24.24 mensuales antes de la instalación. El primer año arroja USD −509.12. Sin reducción de paradas, faltan USD 5.76 al mes incluso antes de recuperar la inversión.

## Escenarios y flujo económico acumulado

| Escenario|Inicio USD|Soporte USD/mes|Horas liberadas/mes|Horas de parada evitadas por incidente |
| ---|---|---|---|--- |
| Conservador|1,000|120|12|0 |
| Base|800|80|22|2 |
| Optimista|700|60|28|3 |

La complejidad de integración modifica la instalación (40, 32 o 28 h a USD 25) y el soporte (6, 4 o 3 h a USD 20). Más ruido implica más revisión. El extremo favorable presupone procesos estables y personal disponible. Son pruebas de sensibilidad, sin probabilidades asignadas a los escenarios.

| Escenario|Mes|TCO USD|Beneficio USD|Neto USD|ROI|Equilibrio (mes) |
| ---|---|---|---|---|---|--- |
| Conservador|1|1,309.76|144.00|-1,165.76|-89.0 %|Sin retorno |
| Conservador|6|2,858.56|864.00|-1,994.56|-69.8 %|Sin retorno |
| Conservador|12|4,717.12|1,728.00|-2,989.12|-63.4 %|Sin retorno |
| Conservador|24|8,434.24|3,456.00|-4,978.24|-59.0 %|Sin retorno |
| Conservador|36|12,151.36|5,184.00|-6,967.36|-57.3 %|Sin retorno |
| Base|1|1,069.76|294.00|-775.76|-72.5 %|34 |
| Base|6|2,418.56|1,764.00|-654.56|-27.1 %|34 |
| Base|12|4,037.12|3,528.00|-509.12|-12.6 %|34 |
| Base|24|7,274.24|7,056.00|-218.24|-3.0 %|34 |
| Base|36|10,511.36|10,584.00|72.64|0.7 %|34 |
| Optimista|1|949.76|381.00|-568.76|-59.9 %|6 |
| Optimista|6|2,198.56|2,286.00|87.44|4.0 %|6 |
| Optimista|12|3,697.12|4,572.00|874.88|23.7 %|6 |
| Optimista|24|6,694.24|9,144.00|2,449.76|36.6 %|6 |
| Optimista|36|9,691.36|13,716.00|4,024.64|41.5 %|6 |

TCO = instalación + meses × operación. Neto = beneficio acumulado − TCO. ROI = 100 × neto / TCO. El equilibrio se redondea al primer mes completo con saldo no negativo. Si el margen mensual es nulo o negativo y hay inversión, no se recupera. Se usan dólares constantes, sin financiación, descuento ni inflación.

## Viabilidad, proveedor e indicadores de control

### ¿Cuándo contratar?

En 36 meses se requieren USD 269.76 + 800/36 = USD 291.98 de beneficio mensual. Con USD 30 de riesgo evitado, el mínimo es 21.83 horas liberadas al mes a USD 12. Sin ese beneficio incierto se necesitan 24.34 horas. El margen de seguridad base a tres años es solo USD 72.64. No se recomienda una compra irrevocable con ese margen.

### Perspectiva independiente del proveedor

El cliente paga Azure y reservas directamente. Para el proveedor se suponen USD 15 de costo directo por hora inicial y 32 h de trabajo. Cobrar USD 800 deja USD 320 de margen bruto (40 %). El soporte y la gestión de agentes facturan USD 100 mensuales. Cuatro horas a USD 14 más USD 14 de herramientas y seguimiento cuestan USD 70. El margen bruto mensual sería USD 30 (30 %). Si se asignan USD 15 mensuales de estructura, el resultado anual con instalación sería USD 500 antes de impuestos. No hay contrato real.

### Plan de medición antes y después

| Indicador|Evidencia del laboratorio|Método para el piloto |
| ---|---|--- |
| Cobertura|PR-01, 5/5 activos|Activos sobre inventario diario. Objetivo 20/20 |
| Eventos|PR-02 a 04, reglas 5710, 60122 y 550|Contar alertas por equipo y separar duplicados |
| Tiempo medio de detección|PR-02, pendiente|Promediar alerta menos origen en UTC |
| Tiempo medio de respuesta|PR-03 y 04, pendiente|Primera acción menos alerta, según ticket |
| Revisión y reportes|PR-01 a 05, sin tiempos|Registrar horas por tarea y minutos por informe |
| Cumplimiento|PR-05, 114/237 aplicables|Comparar la misma política y versión |
| Hallazgos por evaluar|PR-05, 2,267 pendientes|Revisar antigüedad y paquetes únicos |
| Disponibilidad|PR-01, solo una lectura|Minutos operativos sobre minutos previstos |
| Costo mensual|Sin factura|Sumar factura y soporte sin duplicar horas |

Comparar 30 días previos y 30 de piloto con carga similar. El responsable TI documentará falsos positivos, consumo y restauración. Un mes no basta para estimar incidentes infrecuentes.

## Defensa académica 1 de 2

**1. ¿Para qué sirve dentro de una empresa?**  
Permite ver qué equipo rechazó un acceso o qué archivo cambió, y asignar su revisión a un responsable.

**2. ¿Qué pasa sin monitorización centralizada?**  
La investigación depende de acceder a cada máquina y reconstruir horarios. Podrían faltar registros cuando el equipo quede inaccesible.

**3. ¿Qué hicieron ustedes además de instalar Wazuh?**  
Relacionamos cinco identidades con sus redes privadas, ajustamos la vigilancia de archivos y verificamos la recepción de eventos.

**4. ¿Cuál es el aporte técnico?**  
Un procedimiento comprobable para contrastar el servicio local, el estado central y la alerta. La plataforma y sus reglas pertenecen a Wazuh.

**5. ¿Por qué elegirlo frente a un producto comercial?**  
Puede convenir si ya se administra Linux y se quiere controlar la retención. Con escaso personal conviene comparar una oferta gestionada.

**6. ¿Cuánto cuesta implementarlo?**  
El ejemplo reserva USD 800 por 32 horas de trabajo para una central y 20 agentes existentes.

**7. ¿Cuánto cuesta mantenerlo?**  
USD 269.76 al mes, incluidos USD 100 de servicio. El monto depende de tráfico, copias, soporte y retención.

**8. ¿Qué obtiene económicamente?**  
El supuesto base libera USD 264 mensuales de capacidad laboral y agrega USD 30 de pérdidas esperadas evitadas. No hay ventas atribuibles a Wazuh.

## Defensa académica 2 de 2

**9. ¿Cuándo se recupera la inversión?**  
El escenario base alcanza el equilibrio en el mes 34. Sin reducción de interrupciones no recupera la inversión bajo los demás supuestos base.

**10. ¿Qué evidencia respalda los resultados?**  
La bitácora y las capturas respaldan las detecciones. Las tarifas provienen de Azure. Los ahorros son hipótesis que debe probar el piloto.

**11. ¿Puede permitírselo una empresa pequeña?**  
Depende de su presupuesto y de cuánto trabajo manual sustituye. Con pocas horas de revisión puede convenir limitar el alcance o contratar un servicio compartido.

**12. ¿Cuántos equipos puede vigilar?**  
Se verificaron cinco. Veinte es una propuesta de dimensionamiento. El límite depende del volumen, la retención y la capacidad de procesamiento.

**13. ¿Qué limitaciones existen?**  
No se midió el tiempo completo de respuesta, no se demostró contención automática y falta validar y corregir los hallazgos.

**14. ¿Qué ocurre si falla la central?**  
Se interrumpen el análisis y la consulta centralizados. Puede haber pérdida por límites de cola. Se proponen copias verificadas, pruebas de restauración y redundancia si el negocio lo exige.

**15. ¿Por qué tres regiones de Azure?**  
La distribución permitió comprobar rutas entre regiones y equipos heterogéneos. Una pyme puede concentrar la central cerca de sus sistemas y evitar tráfico innecesario.

**16. ¿Cómo protegerían la información?**  
Minimizar campos personales, restringir roles, verificar TLS, cifrar copias, definir plazos de retención y revisar accesos y transferencias con el responsable de privacidad.

## Fuentes y trazabilidad

Consulta del 12 de diciembre de 2026. Las fuentes de precios son dinámicas. La simulación mantiene las tarifas de esta edición.

1. [Microsoft, precios minoristas de Azure y filtros OData](https://learn.microsoft.com/en-us/rest/api/cost-management/retail-prices/azure-retail-prices)

2. [Azure, ejemplo D4s v4 en East US, elegir Linux sin Spot](https://prices.azure.com/api/retail/prices?$filter=armRegionName%20eq%20%27eastus%27%20and%20armSkuName%20eq%20%27Standard_D4s_v4%27)

3. [BCRP, PD04638PD, venta interbancaria del 10 de diciembre](https://estadisticas.bcrp.gob.pe/estadisticas/series/api/PD04638PD/json/2026-12-10/2026-12-10)

4. [Wazuh, arquitectura de la plataforma](https://documentation.wazuh.com/current/getting-started/architecture.html)

5. [Wazuh, guía rápida y dimensionamiento](https://documentation.wazuh.com/current/quickstart.html)

6. [Wazuh Cloud, configuración y precios del servicio](https://documentation.wazuh.com/current/cloud-service/getting-started/starting-faq.html)

7. [Microsoft Sentinel, costos y niveles de compromiso](https://learn.microsoft.com/en-us/azure/sentinel/billing)

8. [Splunk Enterprise Security, opciones de precio](https://www.splunk.com/en_us/products/pricing/cyber-security.html)

9. [Elastic Security Serverless, ingesta y retención](https://www.elastic.co/pricing/serverless-security)

10. [Elastic, integración de integridad de archivos](https://www.elastic.co/docs/reference/integrations/fim)

11. [Security Onion, licencias](https://docs.securityonion.net/en/3/main/license/)

12. [Security Onion, recursos de instalación](https://docs.securityonion.net/en/3/main/hardware/)

13. [UPT, laboratorio y matriz de resultados](https://oscarsalas11.github.io/wazuh-siem-xdr-5-nodos-upt/laboratorio/#s13)

### Reproducción de la estimación

En la API usar las regiones eastus, centralus y mexicocentral y los tamaños Standard_ seguidos de la referencia de la tabla del modelo A. Verificar producto Windows o Linux, unidad horaria y USD. Para el SSD seleccionar meterName igual a E10 LRS Disk en cada región. Reemplazar las reservas y tiempos de trabajo por valores de factura y partes de horas. El tipo de cambio es una referencia histórica, no una cotización bancaria de compra.