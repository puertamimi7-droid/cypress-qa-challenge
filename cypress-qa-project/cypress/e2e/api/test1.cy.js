/// <reference types="cypress" />

// Pruebas de API sobre GET /v1/qa/test1
// Cubre: status code, forma/tipos del contrato de datos, validez del valor
// de fecha devuelto, y tiempo de respuesta (no-funcional).

describe("API echo-serv - GET /v1/qa/test1", () => {
  const endpoint = `${Cypress.env("apiBaseUrl")}/test1`;

  it("Responde 200 OK", () => {
    cy.request("GET", endpoint).then((response) => {
      expect(response.status).to.eq(200);
    });
  });

  it("Devuelve el contrato de datos esperado: { ok: boolean, date: string(ISO) }", () => {
    cy.request("GET", endpoint).then((response) => {
      expect(response.body).to.have.property("ok");
      expect(response.body.ok).to.be.a("boolean");
      expect(response.body.ok).to.eq(true);

      expect(response.body).to.have.property("date");
      expect(response.body.date).to.be.a("string");

      // Validamos que "date" sea un ISO 8601 real y parseable, no solo un string.
      const parsedDate = new Date(response.body.date);
      expect(parsedDate.toString()).to.not.eq("Invalid Date");

      // El servidor entrega la fecha en UTC (sufijo "Z"). Lo documentamos
      // explícitamente porque generó confusión en el reporte manual de bugs
      // (fecha "adelantada" respecto a la hora local de Colombia, UTC-5).
      expect(response.body.date.endsWith("Z")).to.eq(true);
    });
  });

  it("La fecha devuelta corresponde a un momento reciente (dentro de +/- 5 minutos del reloj del test runner)", () => {
    cy.request("GET", endpoint).then((response) => {
      const serverDate = new Date(response.body.date).getTime();
      const now = Date.now();
      const diffMs = Math.abs(now - serverDate);
      const fiveMinutesMs = 5 * 60 * 1000;

      expect(diffMs).to.be.lessThan(fiveMinutesMs);
    });
  });

  it("Responde en menos de 2000 ms", () => {
    cy.request("GET", endpoint).then((response) => {
      expect(response.duration).to.be.lessThan(2000);
    });
  });

  it("Incluye un Content-Type de tipo JSON", () => {
    cy.request("GET", endpoint).then((response) => {
      expect(response.headers["content-type"]).to.include("application/json");
    });
  });
});
