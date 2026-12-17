# Defensa académica por integrante

## Persona 1

**1. ¿Qué problema resuelve el proyecto?**

Permite relacionar una hora, un equipo y una acción sin abrir por separado los registros de cada servidor.

**2. ¿Qué significa SIEM?**

Gestión de información y eventos de seguridad. Recoge registros y ayuda a interpretar alertas.

**3. ¿Qué aporta XDR?**

Extiende la detección y la respuesta entre fuentes. Aquí se verificó la detección. La respuesta automática queda fuera de las pruebas.

**4. ¿Rutas del Caplina es un cliente?**

Es un caso académico ficticio de 32 trabajadores. Las pruebas técnicas sí proceden del laboratorio de Azure.

## Persona 2

**5. ¿Quién desarrolló Wazuh?**

El proyecto Wazuh mantiene la plataforma abierta. Nuestro equipo diseñó el despliegue, configuró la integración y documentó las pruebas.

**6. ¿Qué entregan además de la instalación?**

Un inventario trazable, pruebas con criterios de aceptación y capturas que permiten repetir y revisar cada resultado.

**7. ¿Por qué no Sentinel?**

Conviene compararlo si la empresa usa Microsoft. Habría que estimar ingesta y retención antes de comparar precios.

**8. ¿Qué cambia con Wazuh Cloud?**

El proveedor opera la infraestructura contratada. El cliente mantiene la responsabilidad sobre sus equipos y la atención de las alertas.

**9. ¿El software abierto es gratuito de operar?**

La cotización no incluye una licencia comercial de Wazuh. Sí incluye infraestructura y horas de soporte.

## Gustavo

**10. ¿Por qué seis máquinas y cinco agentes?**

Una VM es la central. El ID 000 identifica al servidor local. Los cinco agentes externos usan los ID 001 a 005.

**11. ¿Por qué tres regiones?**

Para comprobar comunicación privada entre regiones. La central única limita la disponibilidad.

**12. ¿Cómo se conectan México y Central US?**

Cada red se empareja directamente con East US. El diseño no necesita tráfico entre ambas regiones remotas.

**13. ¿Para qué sirven la subred y el NSG?**

La subred delimita direcciones. Un grupo de seguridad de red aplica reglas de entrada y salida. Se comprueban las reglas efectivas en subred e interfaz.

**14. ¿Qué diferencia hay entre 1515 y 1514?**

TCP 1515 se utilizó para registro. TCP 1514 transporta eventos al Manager.

**15. ¿Qué hace cada componente central?**

Manager analiza, Indexer almacena e indexa y Dashboard permite consultar. Un agente observa el equipo de origen.

**16. ¿Qué pasa si cae la central?**

La consulta y el análisis central quedan afectados. Debemos probar recuperación y dimensionar redundancia antes de ofrecer continuidad.

## Oscar

**17. ¿Cómo verificas PR-01?**

Comparo los cinco nombres y estados actuales con el Manager. El evento histórico 501 documenta la conexión en ese momento.

**18. ¿Un agente activo garantiza todos los registros?**

Solo confirma comunicación. Para cada fuente compruebo un evento con fecha y agente conocidos.

**19. ¿Qué detectó 5710?**

Una cuenta SSH inexistente en Ubuntu, con origen de bucle local y nivel 5.

**20. ¿Cumplió el límite de cinco segundos?**

La evidencia no permite calcularlo. Faltan marcas sincronizadas de generación y visualización.

**21. ¿4625 y 60122 son lo mismo?**

4625 identifica el evento de Windows. 60122 identifica la regla de Wazuh asociada.

**22. ¿El tipo 3 demuestra RDP?**

Indica un inicio de red. La atribución depende de hora, usuario y rechazo observado en el cliente.

**23. ¿Por qué hay dos filas de Windows?**

El registro histórico contiene dos eventos. El número de acciones del usuario exige correlacionarlos con el cliente.

**24. ¿Qué garantiza la regla 550?**

En esta prueba registró la modificación del archivo con nivel 7. La autorización se contrasta con el responsable del cambio.

**25. ¿Cómo se obtiene el 48 %?**

De 279 controles se excluyen 42 no aplicables. Los 114 aprobados sobre 237 aplicables dan 48,1 %.

**26. ¿Qué diferencia hay entre SCA y CVE?**

SCA contrasta configuraciones con una política. El inventario asocia versiones de paquetes con identificadores de vulnerabilidades.

**27. ¿El CVE demuestra explotación?**

El índice muestra una asociación. Hay que verificar el aviso del fabricante, la versión instalada y los parches incorporados.

**28. ¿Qué haces si la alerta tarda?**

Reviso una vez el intervalo y el agente. Al vencer el límite muestro el anexo histórico y declaro pendiente la confirmación en vivo.

## Persona 3

**29. ¿Cuánto se gastó realmente en Azure?**

Sin factura consolidada no conocemos el importe pagado. USD 647,16 es un subtotal de referencia para 730 horas y discos de seis VM.

**30. ¿Cuánto invertiría la pyme?**

USD 800 de instalación y USD 269,76 por mes. El costo del primer año sería USD 4.037,12.

**31. ¿Cuánto podría ahorrar?**

USD 264 de tiempo liberado y USD 30 de pérdida esperada evitada al mes. Son USD 24,24 netos mensuales antes de recuperar la instalación.

**32. ¿Cómo calculas el ROI anual?**

El beneficio anual de USD 3.528 menos USD 4.037,12 da −USD 509,12. Dividido por el costo total equivale a −12,6 %.

**33. ¿Por qué el mes 34?**

800 dividido por 24,24 da 33,0033 meses. En el mes 33 aún faltan ocho centavos.

**34. ¿Qué supuesto cambia la decisión?**

Si la interrupción dura lo mismo, el valor mensual de USD 264 deja un déficit de USD 5,76.

## Persona 4

**35. ¿Cuántas pruebas pasaron?**

Cuatro validadas y PR-02 ejecutada con observación de latencia. Las cinco cuentan con evidencia.

**36. ¿Qué queda por corregir?**

Se deben revisar 123 controles fallidos de Ubuntu y clasificar 2.267 registros pendientes. Las prioridades dependen del activo y la exposición.

**37. ¿Cómo protegerían las evidencias?**

Acceso por rol, retención definida y revisión de los datos personales antes de compartir cualquier captura.

**38. ¿Qué medirían en el piloto?**

Durante 30 días compararíamos cobertura, tiempo hasta detectar y responder, horas de revisión y gasto. Probaríamos una restauración.

**39. ¿Dónde se puede verificar el trabajo?**

En el laboratorio publicado, la matriz PR y los 92 anexos numerados. El modelo financiero se descarga por separado.

[Laboratorio](https://oscarsalas11.github.io/wazuh-siem-xdr-5-nodos-upt/laboratorio/) · [Modelo de costos](https://oscarsalas11.github.io/wazuh-siem-xdr-5-nodos-upt/#empresa)
