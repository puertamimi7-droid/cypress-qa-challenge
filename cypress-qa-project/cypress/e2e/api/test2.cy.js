/// <reference types="cypress" />

// Pruebas de API sobre GET /v1/qa/test2
//
// NOTA IMPORTANTE: durante la fase de exploración manual (ver bug report
// adjunto en /docs) se identificó que este endpoint devuelve consistentemente
// un 500 Internal Server Error con un body { code: "SYS-ERR", ... }.
//
// En lugar de omitir el endpoint, lo cubrimos con un test que documenta
// el comportamiento ACTUAL del sistema (regression/bug-guard test). Esto es
// una práctica común quo: si el bug se corrige en el futuro y el endpoint
// empieza a responder 200, este test fallará intencionalmente y actuará
// como alerta de que el contrato cambió y hay que actualizar la suite
// (y cerrar el bug ticket correspondiente).

describe("API echo-serv - GET /v1/qa/test2", () => {
  const endpoint = `${Cypress.env("apiBaseUrl")}/test2`;

  it("[BUG CONOCIDO] Actualmente responde 500 Internal Server Error", () => {
    cy.request({
      method: "GET",
      url: endpoint,
      failOnStatusCode: false, // permitimos inspeccionar el 500 sin que Cypress marque error de red
    }).then((response) => {
      expect(response.status).to.eq(500);

      expect(response.body).to.have.property("status", 500);
      expect(response.body).to.have.property("code", "SYS-ERR");
      expect(response.body).to.have.property("details", "SYSTEM_ERROR");
    });
  });

  it("Responde en menos de 2000 ms incluso al fallar (health-check de latencia del error)", () => {
    cy.request({
      method: "GET",
      url: endpoint,
      failOnStatusCode: false,
    }).then((response) => {
      expect(response.duration).to.be.lessThan(2000);
    });
  });

  it("Comparativo: confirma que la falla es específica de test2 y no una caída general del servidor", () => {
    const test1Endpoint = `${Cypress.env("apiBaseUrl")}/test1`;

    cy.request("GET", test1Endpoint).then((healthyResponse) => {
      expect(healthyResponse.status).to.eq(200);

      cy.request({
        method: "GET",
        url: endpoint,
        failOnStatusCode: false,
      }).then((brokenResponse) => {
        expect(brokenResponse.status).to.eq(500);
      });
    });
  });
});
