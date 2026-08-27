const { defineConfig } = require("cypress");

module.exports = defineConfig({
  // baseUrl apunta al sitio de UI. Las pruebas de API usan la URL completa
  // de echo-serv, ya que vive en un dominio distinto.
  e2e: {
    baseUrl: "https://automationexercise.com",
    viewportWidth: 1280,
    viewportHeight: 800,
    defaultCommandTimeout: 10000,
    requestTimeout: 15000,
    responseTimeout: 15000,
    video: false,
    retries: {
      runMode: 2,
      openMode: 0,
    },
    env: {
      apiBaseUrl: "https://echo-serv.tbxnet.com/v1/qa",
    },
    setupNodeEvents(on, config) {
      // hook reservado para reportes/plugins futuros
      return config;
    },
  },
});
