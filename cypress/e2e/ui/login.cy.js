/// <reference types="cypress" />

// Caso de prueba opcional (bonus) "Flujo de Login".
// Se incluye además del registro para mostrar cobertura del caso feliz
// y del caso de error, tal como lo haría un QA senior en un smoke suite.
//
// IMPORTANTE: para que el escenario "login exitoso" funcione, se necesita
// una cuenta ya existente en el sitio. Como Automation Exercise no expone
// un endpoint de seed de datos, este spec crea su propia cuenta en un
// "before" y la elimina al final, para no depender de datos externos ni
// dejar residuos.

describe("Automation Exercise - Login", () => {
  const uniqueId = Date.now();
  const testUser = {
    name: `Login QA ${uniqueId}`,
    email: `login.qa.${uniqueId}@cypressmail.com`,
    password: "Cypress#2026!",
  };

  before(() => {
    // Seed: creamos una cuenta mínima válida vía UI para poder loguearnos después.
    cy.fixture("user").then((data) => {
      cy.visit("/login");
      cy.get('input[data-qa="signup-name"]').type(testUser.name);
      cy.get('input[data-qa="signup-email"]').type(testUser.email);
      cy.get('button[data-qa="signup-button"]').click();

      cy.fillAccountInformationForm({
        ...data,
        email: testUser.email,
        password: testUser.password,
      });

      cy.get('h2[data-qa="account-created"]').should("be.visible");
      cy.get('a[data-qa="continue-button"]').click();
      // Cerramos sesión para dejar el estado limpio antes de probar login
      cy.contains("a", "Logout").click();
    });
  });

  beforeEach(() => {
    cy.visit("/login");
  });

  it("Login exitoso con credenciales correctas", () => {
    cy.contains("h2", "Login to your account").should("be.visible");
    cy.get('input[data-qa="login-email"]').type(testUser.email);
    cy.get('input[data-qa="login-password"]').type(testUser.password, {
      log: false,
    });
    cy.get('button[data-qa="login-button"]').click();

    cy.get(".navbar-nav").should(
      "contain.text",
      `Logged in as ${testUser.name}`
    );
  });

  it("Muestra error con credenciales incorrectas", () => {
    cy.get('input[data-qa="login-email"]').type(testUser.email);
    cy.get('input[data-qa="login-password"]').type("passwordIncorrecto123", {
      log: false,
    });
    cy.get('button[data-qa="login-button"]').click();

    cy.get(".login-form").within(() => {
      cy.contains("Your email or password is incorrect!").should(
        "be.visible"
      );
    });
  });

  after(() => {
    // Cleanup final: iniciamos sesión una vez más solo para borrar la cuenta.
    cy.visit("/login");
    cy.get('input[data-qa="login-email"]').type(testUser.email);
    cy.get('input[data-qa="login-password"]').type(testUser.password, {
      log: false,
    });
    cy.get('button[data-qa="login-button"]').click();
    cy.deleteCurrentAccount();
  });
});
