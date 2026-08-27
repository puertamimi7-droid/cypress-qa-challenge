# Resultados y recomendaciones de mejora

Este documento resume los hallazgos obtenidos durante la implementación y ejecución
de la suite de pruebas (UI + API), y propone mejoras concretas para la aplicación
bajo prueba. Todas las observaciones están basadas en comportamiento real
verificado durante la exploración manual y la automatización con Cypress —
no se incluyen suposiciones sin evidencia.

## 1. Bug confirmado: `GET /v1/qa/test2` devuelve 500

**Severidad:** Alta
**Estado:** Reproducible de forma consistente

El endpoint responde `500 Internal Server Error` con el body:
```json
{"code":"SYS-ERR","message":"An Error","details":"SYSTEM_ERROR","status":500}
```

Ver el reporte formal completo en [`bugreport-test2.md`](./bugreport-test2.md).

Este comportamiento está cubierto por un test de regresión en
`cypress/e2e/api/test2.cy.js`, que documenta el estado actual y alertará
automáticamente si el contrato de la API cambia en el futuro.

## 2. Recomendación: documentar explícitamente la zona horaria de la API

**Endpoint afectado:** `GET /v1/qa/test1`
**Tipo:** Mejora de documentación, no un bug

El campo `date` se entrega correctamente en formato ISO 8601 con sufijo `Z`
(UTC), pero esto no está documentado en el explorer de la API
(`echo-serv.tbxnet.com/explorer`). Durante la fase de exploración manual, esto
generó una confusión real: la fecha parecía estar "adelantada" respecto a la
hora local de Colombia (UTC-5), cuando en realidad el dato era correcto y solo
faltaba aclarar la convención de zona horaria usada.

**Sugerencia:** agregar una nota en la documentación del endpoint indicando
explícitamente que `date` se entrega en UTC.

## 3. Recomendación: exponer un mecanismo de reseteo de datos para QA

**Aplicación:** Automation Exercise (UI)

El sitio no cuenta con un endpoint o mecanismo de "seed"/reset de datos de
prueba. Esto obliga a que cada test de automatización que necesite un usuario
existente (por ejemplo, para probar el login) deba primero **crear su propia
cuenta vía UI** y eliminarla al finalizar, en lugar de partir de datos ya
preparados.

**Impacto observado:**
- Aumenta el tiempo de ejecución de la suite (cada test de login primero
  ejecuta un registro completo).
- Introduce dependencia entre pasos dentro de un mismo spec, en vez de casos
  de prueba completamente aislados.

**Sugerencia:** exponer un endpoint de test/QA (protegido por un token o
solo disponible en ambiente de staging) que permita crear/eliminar usuarios
de prueba directamente vía API, evitando pasar por el flujo completo de UI
solo para preparar datos.

## 4. Recomendación: mensajes de error más específicos en la API

**Endpoint afectado:** `GET /v1/qa/test2`

El body de error actual (`{"code":"SYS-ERR","message":"An Error",...}`) es
genérico y no aporta información accionable sobre la causa real de la falla
interna. Un código y mensaje más descriptivos facilitarían el diagnóstico
tanto a QA como al equipo de backend al momento de investigar el bug
reportado en la sección 1.

## Resumen

| # | Hallazgo | Tipo | Cubierto por test automatizado |
|---|----------|------|-------------------------------|
| 1 | 500 en `/v1/qa/test2` | Bug funcional | Sí — `test2.cy.js` |
| 2 | Falta aclarar zona horaria UTC en docs | Mejora de documentación | Sí — `test1.cy.js` valida y documenta el sufijo `Z` |
| 3 | Sin mecanismo de reset de datos de QA | Mejora de testabilidad | No aplica (limitación de la app, no del test) |
| 4 | Mensajes de error de API poco descriptivos | Mejora de UX para desarrolladores | No aplica (observación cualitativa) |
