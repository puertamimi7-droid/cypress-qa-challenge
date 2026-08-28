/// <reference types="cypress" />

// Pruebas de API sobre GET y POST /v1/echo (Echo Server)
//
// Documentación real confirmada vía Swagger (echo-serv.tbxnet.com/explorer):
//   Parámetros (query, ambos métodos):
//     - text        (string, requerido)  -> texto que se repite en la respuesta
//     - randomawait (number, opcional)   -> tiempo máx. en segundos de delay aleatorio
//     - wait        (number, opcional)   -> tiempo fijo en segundos de delay forzado
//     - errorCode   (number, opcional)   -> si se envía, el servidor responde con ese código HTTP
//
//   Respuestas documentadas:
//     200 -> { "text": "string" }
//     400 -> { "code": "string", "message": "string" }
//     500 -> { "code": "string", "message": "string" }
//
// Este spec cubre, para cada endpoint, los 4 aspectos requeridos:
// Status Code, Response Time (<3s), Response Body, y Headers — además de
// manejo explícito de errores usando el parámetro errorCode.

const baseUrl = "https://echo-serv.tbxnet.com/v1/echo";
const MAX_RESPONSE_TIME = 3000; // ms, según lo pedido en la consigna

describe("API Echo Server - GET /v1/echo", () => {
  it("Responde 200 OK y repite el texto enviado en el body", () => {
    cy.request("GET", `${baseUrl}?text=HolaQA`).then((response) => {
      expect(response.status).to.eq(200);
      expect(response.body).to.have.property("text", "HolaQA");
    });
  });

  it("Responde en menos de 3000 ms", () => {
    cy.request("GET", `${baseUrl}?text=Performance`).then((response) => {
      expect(response.duration).to.be.lessThan(MAX_RESPONSE_TIME);
    });
  });

  it("Incluye los headers esperados en la respuesta", () => {
    cy.request("GET", `${baseUrl}?text=Headers`).then((response) => {
      expect(response.headers).to.have.property("content-type");
      expect(response.headers["content-type"]).to.include("application/json");

      // Cloudflare es el proveedor real que sirve esta API; validamos su
      // presencia como evidencia de que la respuesta pasó por la
      // infraestructura esperada.
      expect(response.headers).to.have.property("server", "cloudflare");
    });
  });

  it("Devuelve 400 Bad Request si falta el parámetro requerido 'text'", () => {
    cy.request({
      method: "GET",
      url: baseUrl,
      failOnStatusCode: false,
    }).then((response) => {
      expect(response.status).to.eq(400);
      expect(response.body).to.have.property("code");
      expect(response.body).to.have.property("message");
    });
  });

  it("Maneja errores de forma controlada usando el parámetro errorCode (fuerza un 500)", () => {
    cy.request({
      method: "GET",
      url: `${baseUrl}?text=ForzarError&errorCode=500`,
      failOnStatusCode: false,
    }).then((response) => {
      expect(response.status).to.eq(500);
      expect(response.body).to.have.property("code");
      expect(response.body).to.have.property("message");
    });
  });

  it("Maneja errores de forma controlada usando el parámetro errorCode (fuerza un 404)", () => {
    cy.request({
      method: "GET",
      url: `${baseUrl}?text=ForzarError&errorCode=404`,
      failOnStatusCode: false,
    }).then((response) => {
      expect(response.status).to.eq(404);
    });
  });
});

describe("API Echo Server - POST /v1/echo", () => {
  it("Responde 200 OK y repite el texto enviado como query param", () => {
    cy.request("POST", `${baseUrl}?text=HolaQA`).then((response) => {
      expect(response.status).to.eq(200);
      expect(response.body).to.have.property("text", "HolaQA");
    });
  });

  it("Responde en menos de 3000 ms", () => {
    cy.request("POST", `${baseUrl}?text=Performance`).then((response) => {
      expect(response.duration).to.be.lessThan(MAX_RESPONSE_TIME);
    });
  });

  it("Incluye los headers esperados en la respuesta", () => {
    cy.request("POST", `${baseUrl}?text=Headers`).then((response) => {
      expect(response.headers).to.have.property("content-type");
      expect(response.headers["content-type"]).to.include("application/json");
      expect(response.headers).to.have.property("server", "cloudflare");
    });
  });

  it("Maneja errores de forma controlada usando el parámetro errorCode (fuerza un 500)", () => {
    cy.request({
      method: "POST",
      url: `${baseUrl}?text=ForzarError&errorCode=500`,
      failOnStatusCode: false,
    }).then((response) => {
      expect(response.status).to.eq(500);
      expect(response.body).to.have.property("code");
      expect(response.body).to.have.property("message");
    });
  });

  it("Respeta el parámetro 'wait': la respuesta tarda al menos lo indicado", () => {
    const waitSeconds = 1;
    cy.request(
      "POST",
      `${baseUrl}?text=DelayTest&wait=${waitSeconds}`
    ).then((response) => {
      expect(response.status).to.eq(200);
      // La respuesta debe tardar al menos "wait" segundos, pero seguir
      // estando dentro del límite de 3000 ms permitido por la consigna.
      expect(response.duration).to.be.gte(waitSeconds * 1000);
      expect(response.duration).to.be.lessThan(MAX_RESPONSE_TIME);
    });
  });
});
