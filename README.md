# Cypress QA Challenge — Automation Exercise + echo-serv API

Suite de pruebas automatizadas con **Cypress** implementada para el ejercicio de QA.
Cubre pruebas de UI sobre [Automation Exercise](https://automationexercise.com/) y
pruebas de API sobre dos endpoints de [echo-serv](https://echo-serv.tbxnet.com/explorer/#/QA).

## Estructura del proyecto

```
cypress-qa-project/
├── cypress/
│   ├── e2e/
│   │   ├── ui/
│   │   │   ├── user_registration.cy.js   # Caso elegido: Registro de Usuario
│   │   │   └── login.cy.js               # Bonus: Flujo de Login (positivo + negativo)
│   │   └── api/
│   │       ├── test1.cy.js               # GET /v1/qa/test1
│   │       ├── test2.cy.js               # GET /v1/qa/test2 (bug conocido, ver results/)
│   │       └── echo.cy.js                # GET y POST /v1/echo (Echo Server) — punto adicional
│   ├── fixtures/
│   │   └── user.json                     # Datos base reutilizables para el registro
│   └── support/
│       ├── commands.js                   # Comandos custom (fillAccountInformationForm, deleteCurrentAccount)
│       └── e2e.js
├── results/
│   ├── bugreport-test2.md                # Bug report formal del 500 en /v1/qa/test2
│   └── improvement-recommendations.md    # Recomendaciones de mejora (documentación, testabilidad, etc.)
├── cypress.config.js
├── package.json
└── README.md
```

## Requisitos

- Node.js 16+
- npm

## Instalación

```bash
# 1. Clonar el repositorio
git clone https://github.com/puertamimi7-droid/cypress-qa-challenge.git

# 2. Entrar a la carpeta del proyecto
cd cypress-qa-challenge

# 3. Instalar dependencias (incluye Cypress)
npm install
```

## Ejecución

```bash
# Abrir el runner interactivo de Cypress
npm run cy:open

# Correr toda la suite en modo headless
npm run cy:run

# Correr solo las pruebas de UI
npm run test:ui

# Correr solo las pruebas de API
npm run test:api
```

## Parte 1 — Pruebas de UI

**Caso elegido:** *Registro de Usuario* (`user_registration.cy.js`)

Flujo cubierto de punta a punta:
1. Verifica que el home cargue correctamente.
2. Va a *Signup / Login* y completa nombre + email únicos (usando timestamp, para
   evitar colisiones al re-ejecutar la suite contra el mismo ambiente).
3. Completa el formulario de "Enter Account Information" (datos personales,
   dirección, checkboxes de newsletter/ofertas).
4. Valida que aparezca **"Account Created!"**.
5. Valida que la sesión quede iniciada (`Logged in as <nombre>`).
6. **Limpieza:** elimina la cuenta creada al final del test, para no ensuciar
   el ambiente de pruebas ni acumular usuarios de test indefinidamente.

Se incluye además un test de borde para el mensaje de email duplicado.

**Bonus (no solicitado explícitamente, agregado como valor agregado):**
`login.cy.js` cubre login exitoso y login con credenciales incorrectas,
haciendo su propio seed/cleanup de datos vía UI.

### Decisiones de diseño

- Se usan los atributos `data-qa` expuestos por el propio sitio (pensados
  para automatización) en lugar de selectores CSS frágiles basados en clases
  visuales, para que la suite sea más resiliente a cambios de estilos.
- Los emails de prueba se generan dinámicamente (`Date.now()`), evitando que
  la suite falle en corridas repetidas por "Email Address already exist!".
- Se agregó un manejador global de `uncaught:exception` porque el sitio
  carga scripts/anuncios de terceros que en ocasiones lanzan errores en
  consola no relacionados con la funcionalidad bajo prueba.

## Parte 2 — Pruebas de API

Se probaron los dos endpoints disponibles en el explorer de QA:
`GET /v1/qa/test1` y `GET /v1/qa/test2`.

### `test1.cy.js`
- Status code 200.
- Contrato de datos: `{ ok: boolean, date: string }`.
- La fecha es un ISO 8601 válido y parseable.
- La fecha corresponde a un momento reciente (tolerancia de 5 minutos)
  — importante: el servidor entrega la fecha en **UTC**, no en hora local.
- Tiempo de respuesta < 2000 ms.
- `Content-Type` es JSON.

### `test2.cy.js`
Durante la exploración manual (ver `results/bugreport-test2.md`) se detectó que
este endpoint devuelve **consistentemente un 500 Internal Server Error** con
el body `{ "code": "SYS-ERR", "message": "An Error", "details": "SYSTEM_ERROR", "status": 500 }`.

En vez de omitir el endpoint, se decidió cubrirlo con pruebas que **documentan
el comportamiento actual como un "bug-guard test"**:
- Confirma el 500 y el body de error exacto.
- Verifica que el tiempo de respuesta del error también sea razonable.
- Compara contra `test1` para descartar una caída general del servidor y
  confirmar que la falla está aislada a `test2`.

> Si en el futuro el endpoint se corrige y comienza a responder 200, estos
> tests fallarán intencionalmente — eso es una señal correcta de que hay que
> actualizar la suite y cerrar el ticket del bug.

## Punto adicional — Pruebas de API con Echo Server (`GET`/`POST /v1/echo`)

Este es un punto separado del examen ("Parte 2: Pruebas de API con Echo Server"),
distinto del anterior. Se seleccionaron los endpoints **`GET /v1/echo`** y
**`POST /v1/echo`**, documentados en el
[Swagger de echo-serv](https://echo-serv.tbxnet.com/explorer/#/Echo) bajo la
sección "Echo":

| Parámetro (query) | Requerido | Descripción |
|---|---|---|
| `text` | Sí | Texto que el servidor repite en la respuesta |
| `randomawait` | No | Tiempo máx. en segundos de delay aleatorio |
| `wait` | No | Tiempo fijo en segundos de delay forzado |
| `errorCode` | No | Si se envía, el servidor responde con ese código HTTP a propósito |

`echo.cy.js` cubre, para **ambos** métodos (GET y POST), los 4 aspectos
pedidos explícitamente en la consigna:

- **Status Code**: valida `200` en el caso exitoso.
- **Response Time**: valida que la respuesta tarde menos de **3000 ms**.
- **Response Body**: valida que el `text` devuelto coincida exactamente con
  el enviado, y que las respuestas de error tengan la forma
  `{ code, message }`.
- **Headers**: valida `Content-Type: application/json` y la presencia del
  header `server: cloudflare` (infraestructura real que sirve la API).

**Manejo de errores:** en vez de esperar a que ocurra un error real, se
aprovecha el parámetro `errorCode` que expone la propia API para **forzar**
errores de forma controlada y reproducible (`400`, `404`, `500`), incluyendo
el caso de omitir el parámetro requerido `text` (que la API rechaza con
`400` automáticamente).

**Aserción adicional relevante:** se valida que el parámetro `wait` efectivamente
retrase la respuesta el tiempo indicado (`response.duration >= wait * 1000`),
confirmando que el parámetro de simulación de latencia funciona como está
documentado — útil para pruebas de rendimiento/timeout en quien consuma esta API.

## Bugs encontrados durante la exploración (Fase de Bug Reporting)

| Endpoint | Resultado | ¿Es bug? |
|---|---|---|
| `GET /v1/qa/test1` | 200 OK, contrato correcto | No |
| `GET /v1/qa/test2` | 500 Internal Server Error (`SYS-ERR` / `SYSTEM_ERROR`) | **Sí** — ver `results/bugreport-test2.md` |

## Resultados y documentación de mejora

En la carpeta [`results/`](./results) se documentan:
- **`bugreport-test2.md`** — bug report formal (formato estándar de issue template)
  del error 500 encontrado en `GET /v1/qa/test2`.
- **`improvement-recommendations.md`** — recomendaciones de mejora para la
  aplicación y la API, basadas en hallazgos reales durante la exploración
  manual y la automatización (documentación de zona horaria, testabilidad,
  mensajes de error, etc.).

## Posibles mejoras futuras (fuera de alcance de este ejercicio)

- Agregar `cypress-axe` para auditoría básica de accesibilidad en el flujo de registro.
- Parametrizar los datos de usuario con una librería tipo `@faker-js/faker`
  en lugar de valores fijos en la fixture.
- Agregar un job de CI (GitHub Actions) que corra `npm run cy:run` en cada push.
- Mockear/interceptar (`cy.intercept`) las respuestas de `test2` para poder
  probar cómo reacciona la UI ante un 500, si en algún momento la API pública
  consume este endpoint.
