import "./commands";

// Automation Exercise a veces inyecta anuncios/scripts de terceros que lanzan
// excepciones no controladas en la página y que no tienen relación con la
// funcionalidad que estamos probando. Evitamos que esas excepciones tumben
// el test (mismo tipo de "ruido" que vimos en la consola de echo-serv).
Cypress.on("uncaught:exception", () => {
  return false;
});
