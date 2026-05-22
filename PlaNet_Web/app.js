(function () {
  "use strict";

  function bootstrapPlaNetWeb() {
    const data = window.PlaNetData;
    const graphNamespace = window.PlaNetGraph;
    const routesNamespace = window.PlaNetRoutes;
    const uiNamespace = window.PlaNetUI;

    if (!data || !graphNamespace || !routesNamespace || !uiNamespace) {
      throw new Error("No se pudieron cargar todos los módulos de PlaNet_Web.");
    }

    const grafo = new graphNamespace.GrafoAereo(
      data.CITY_NODES,
      data.BASE_ROUTES
    );

    const optimizador = new routesNamespace.OptimizadorRutas(grafo, data);

    const ui = new uiNamespace.ControladorPlaNetUI({
      grafo,
      optimizador,
      data
    });

    ui.initialize();

    window.PlaNetApp = {
      data,
      grafo,
      optimizador,
      ui
    };
  }

  window.addEventListener("DOMContentLoaded", bootstrapPlaNetWeb);
})();
