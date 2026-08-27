// Comando custom: completa el formulario "ENTER ACCOUNT INFORMATION" completo
// de Automation Exercise a partir de un objeto de datos de usuario.
// Se separa del test para poder reutilizarlo en distintos escenarios
// (registro simple, registro + compra, etc.) sin duplicar selectores.
Cypress.Commands.add("fillAccountInformationForm", (user) => {
  // Título / género
  cy.get(`#id_gender${user.genderId}`).check({ force: true });

  // La página ya trae el name/email precargados desde el paso anterior,
  // pero verificamos que el email sea el correcto por seguridad del test.
  cy.get("#email").should("have.value", user.email);

  cy.get("#password").type(user.password, { log: false });
  cy.get("#days").select(user.birthDay);
  cy.get("#months").select(user.birthMonth);
  cy.get("#years").select(user.birthYear);

  cy.get("#newsletter").check({ force: true });
  cy.get("#optin").check({ force: true });

  cy.get("#first_name").type(user.firstName);
  cy.get("#last_name").type(user.lastName);
  cy.get("#company").type(user.company);
  cy.get("#address1").type(user.address1);
  cy.get("#address2").type(user.address2);
  cy.get("#country").select(user.country);
  cy.get("#state").type(user.state);
  cy.get("#city").type(user.city);
  cy.get("#zipcode").type(user.zipcode);
  cy.get("#mobile_number").type(user.mobileNumber);

  cy.get('button[data-qa="create-account"]').click();
});

// Comando custom: elimina la cuenta creada durante el test para dejar
// el ambiente de pruebas limpio (Automation Exercise no tiene un endpoint
// de "reset", así que el propio flujo de UI se encarga del cleanup).
Cypress.Commands.add("deleteCurrentAccount", () => {
  cy.get('a[href="/delete_account"]').click();
  cy.get('h2[data-qa="account-deleted"]').should("be.visible");
  cy.get('a[data-qa="continue-button"]').click();
});
