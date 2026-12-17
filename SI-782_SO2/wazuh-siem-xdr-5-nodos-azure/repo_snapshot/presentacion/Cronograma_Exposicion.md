# Ensayo y cronómetro

Iniciar con el saludo. La reserva final incluye el cambio de ventana o expositor. La columna breve sustituye el reloj de las diapositivas.

|N.º|Responsable|Tema|Principal|Breve|Reserva final principal / breve|
|---|---|---|---|---|---|
|1|Persona 1|Wazuh SIEM/XDR|00:00 a 00:35|00:00 a 00:25|5 s / 3 s|
|2|Persona 1|¿Quién cambió el archivo de reservas?|00:35 a 02:00|00:25 a 01:30|5 s / 3 s|
|3|Persona 2|¿Qué aportó el equipo a Wazuh?|02:00 a 03:05|01:30 a 02:15|5 s / 3 s|
|4|Persona 2|¿Cuándo conviene autogestionar Wazuh?|03:05 a 04:00|02:15 a 03:00|5 s / 3 s|
|5|Gustavo|Cinco agentes llegan a una central privada|04:00 a 05:05|03:00 a 03:50|5 s / 3 s|
|6|Gustavo|Cómo resolvimos la conectividad entre regiones|05:05 a 06:05|03:50 a 04:35|5 s / 3 s|
|7|Gustavo|El recorrido de un evento en la central|06:05 a 07:00|04:35 a 05:15|5 s / 3 s|
|8|Oscar|PR-01. Cinco agentes activos en el Manager|07:00 a 08:00|05:15 a 06:00|10 s / 5 s|
|9|Oscar|PR-02. Ubuntu registra un rechazo SSH|08:00 a 10:00|06:00 a 07:30|10 s / 5 s|
|10|Oscar|PR-03. Windows identifica el inicio fallido|10:00 a 12:00|07:30 a 09:00|10 s / 5 s|
|11|Oscar|PR-04. Wazuh detecta un cambio de archivo|12:00 a 14:00|09:00 a 10:30|10 s / 5 s|
|12|Oscar|PR-05. Controles CIS y paquetes por revisar|14:00 a 15:00|10:30 a 11:15|10 s / 5 s|
|13|Persona 3|¿Cuánto costaría operar la solución?|15:00 a 16:00|11:15 a 12:00|5 s / 3 s|
|14|Persona 3|El caso base recuperaría la inversión en el mes 34|16:00 a 17:10|12:00 a 12:50|5 s / 3 s|
|15|Persona 3|¿Qué pasa si la interrupción dura lo mismo?|17:10 a 18:00|12:50 a 13:30|5 s / 3 s|
|16|Persona 4|Qué demostraron las cinco pruebas|18:00 a 19:05|13:30 a 14:20|5 s / 3 s|
|17|Persona 4|La decisión es medir antes de ampliar|19:05 a 20:00|14:20 a 15:00|5 s / 3 s|

**Totales comprobados** 1.200 s y 900 s. La versión breve asigna 1:30, 1:30, 2:15, 6:00, 2:15 y 1:30. Los relevos son a 01:30, 03:00, 05:15, 11:15 y 13:30. En el plan completo se hacen a 02:00, 04:00, 07:00, 15:00 y 18:00.

## Cómo recortar sin perder las cinco pruebas

- Persona 1 conserva la pregunta inicial y los objetivos. Omite la historia de la llamada a soporte.
- Persona 2 compara solo una alternativa y da un ejemplo de integración.
- Gustavo usa el diagrama y la imagen de Azure, sin cambiar de pestaña para cada enlace.
- Oscar conserva las cinco ventanas. Dedica 45, 90, 90, 90 y 45 segundos. En los bloques de 90 s usa 25 s para la acción, 15 s para consultar, 45 s para interpretar o mostrar el respaldo y 5 s para cambiar. En los de 45 s usa 10 s para abrir, 30 s para verificar y 5 s para cambiar.
- Persona 3 da el subtotal, la inversión y el saldo, sin abrir el simulador. Persona 4 resume la matriz y deja el enlace visible desde 14:20.

## Ensayo del grupo

Una persona controla el reloj y señala los últimos 10 s. Ensayen una vez con las ventanas y otra sin conexión. Los tiempos incluyen pausas para señalar datos. Si sobra tiempo, amplíen una fila e identifiquen su procedencia. Si falta tiempo, omitan un comentario secundario. Nunca prolonguen una consulta a costa del siguiente turno. Cierre principal a las 19:45 y fin como máximo a las 20:00. En formato breve inicien la despedida a las 14:48.

## Guion literal alternativo para 15 minutos

Aplica las mismas acciones de pantalla y los límites breves de la tabla. En cada prueba lee los datos que realmente aparezcan.

**1. Persona 1**

«Buenos días. Somos el equipo de Sistemas Operativos II. Vamos a mostrar cómo localizar un acceso rechazado y un cambio de archivo desde una misma consola.»

**2. Persona 1**

«En nuestra agencia ficticia de Tacna, una reserva desaparece. Atención al cliente espera mientras soporte busca registros en equipos distintos. Un SIEM reúne y analiza los eventos. XDR amplía la detección y la respuesta entre fuentes. Nuestro objetivo fue comprobar la cobertura de cinco equipos y localizar señales concretas. Persona 2 explicará nuestro aporte.»

**3. Persona 2**

«Wazuh aporta agentes, reglas y evaluación de configuraciones. Nuestro equipo conectó cinco sistemas en tres regiones y estableció cómo validar las alertas con evidencia. La empresa podría reutilizar esas pruebas para comprobar qué datos recibe.»

**4. Persona 2**

«La edición autogestionada nos permite operar la central directamente. Frente a un servicio gestionado como Wazuh Cloud, asumimos el trabajo de mantenimiento. Para la agencia necesitamos saber si las horas de investigación que libera compensan ese costo. Gustavo explicará la red.»

**5. Gustavo**

«Desplegamos una central y cinco equipos. Windows Server comparte East US con la central. Ubuntu, AlmaLinux y Windows 11 están en Central US. Debian está en Mexico Central. Las dos regiones remotas llegan directamente a East US. El servidor central sigue siendo único.»

**6. Gustavo**

«Aquí están las seis máquinas en Azure. Separamos direcciones mediante subredes y revisamos las reglas de los NSG. Cuando los nodos remotos no alcanzaban al Manager, verificamos los rangos y emparejamos las redes. Repetimos la comprobación privada de TCP 1515 para registro y 1514 para eventos.»

**7. Gustavo**

«El agente recoge el registro y el Manager evalúa las reglas. El Indexer almacena las alertas. En Dashboard podemos abrirlas y contrastarlas con su origen. Oscar, te dejo la consola para comprobarlo.»

**8. Oscar**

«Consulto los agentes. Leo los estados actuales de 001 a 005. El 000 es el propio servidor. Comparo la lista con el Dashboard y paso a Ubuntu.»

**9. Oscar**

«Anoto la hora del intento local en Ubuntu. Busco el rechazo de la cuenta ficticia y el origen 127.0.0.1. En Threat Hunting filtro el agente 002 y la regla 5710. Comparo el usuario y la hora. En el laboratorio se detectó el evento. Queda por medir la latencia hasta que aparece en pantalla.»

**10. Oscar**

«Uso el cliente privado de Escritorio Remoto con datos ficticios una sola vez. Comparo el rechazo con el agente 001 en Wazuh. Windows usa el evento 4625 y Wazuh la regla 60122. El tipo 3 indica acceso por red. Lo vinculamos con RDP mediante la hora y el cliente.»

**11. Oscar**

«Verifico la ruta del archivo de control existente en Ubuntu. Añado una línea y muestro la hora. En FIM busco el agente 002, la regla 550 y la acción modified. Compruebo que coincida la ruta. El cambio debe contrastarse con las autorizaciones.»

**12. Oscar**

«El control CIS histórico muestra 114 aprobados de 237 aplicables. Ahora identifico un paquete y su CVE en el inventario. Hace falta revisar la versión con el fabricante. Persona 3 explicará los costos.»

**13. Persona 3**

«Las seis máquinas durante 730 horas más discos costarían unos 647 dólares mensuales antes de extras. La agencia usaría sus veinte equipos y una central. Calculamos 800 dólares de instalación y 269 dólares con 76 centavos al mes.»

**14. Persona 3**

«Valoramos veintidós horas liberadas en 264 dólares y las posibles pérdidas evitadas en treinta dólares al mes. Restando la operación, el saldo mensual es de 24 dólares con 24 centavos. Recuperar los 800 iniciales requeriría 34 meses.»

**15. Persona 3**

«A tres años el retorno base sería de apenas 0,7 %. Si las interrupciones duran lo mismo, el tiempo liberado no cubre la operación. Persona 4 explicará cómo validar la decisión.»

**16. Persona 4**

«Comprobamos cinco agentes, dos rechazos de acceso y una modificación de archivo. Revisamos configuraciones y paquetes. Hay cuatro pruebas validadas y una con observación por la latencia SSH. Quedan controles fallidos y registros pendientes de evaluación.»

**17. Persona 4**

«Aquí pueden revisar las evidencias en GitHub Pages. Antes de ampliar proponemos medir tiempos y costos durante treinta días y probar la recuperación de la central. Gracias por su atención. Quedamos atentos a sus preguntas.»
