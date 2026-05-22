(function () {
  "use strict";

  class ControladorPlaNetUI {
    constructor({ grafo, optimizador, data }) {
      this.grafo = grafo;
      this.optimizador = optimizador;
      this.data = data;

      this.cityNodeByName = new Map(
        grafo.getCityNodes().map((node) => [node.name, node])
      );

      this.state = {
        activeMatrixKey: "A",
        currentQuery: null,
        highlightedPath: null,
        oneStopIndex: 0,
        twoStopIndex: 0,
        optimalIndex: 0,
        optimalPanelIndex: 0,
        activeHighlightKind: null
      };

      this.queryStyles = {
        direct: { color: "#2b78e4", marker: "queryDirect" },
        oneStop: { color: "#2d9c5a", marker: "queryOne" },
        twoStops: { color: "#d9485f", marker: "queryTwo" },
         custom: { color: "#10d1af", marker: "queryCustom" },
        optimal: { color: "#1b7f8d", marker: "queryOptimal" }
      };

      this.cacheDom();
    }

    cacheDom() {
      this.dom = {
        splashScreen: document.getElementById("splashScreen"),
        enterButton: document.getElementById("enterButton"),
        appShell: document.getElementById("appShell"),
        cityList: document.getElementById("cityList"),
        heroStats: document.getElementById("heroStats"),
        queryForm: document.getElementById("queryForm"),
        queryOrigin: document.getElementById("queryOrigin"),
        queryDestination: document.getElementById("queryDestination"),
        swapCities: document.getElementById("swapCities"),
        clearQuery: document.getElementById("clearQuery"),
        querySummary: document.getElementById("querySummary"),
        resultCards: document.getElementById("resultCards"),
        showDirect: document.getElementById("showDirect"),
        showOneStop: document.getElementById("showOneStop"),
        showTwoStops: document.getElementById("showTwoStops"),
        showOptimal: document.getElementById("showOptimal"),
        resetGraph: document.getElementById("resetGraph"),
        optimalSummaryText: document.getElementById("optimalSummaryText"),
        optimalViewport: document.getElementById("optimalViewport"),
        optimalTrack: document.getElementById("optimalTrack"),
        optimalPrev: document.getElementById("optimalPrev"),
        optimalNext: document.getElementById("optimalNext"),
        routeForm: document.getElementById("routeForm"),
        routeOrigin: document.getElementById("routeOrigin"),
        routeDestination: document.getElementById("routeDestination"),
        routeFeedback: document.getElementById("routeFeedback"),
        networkSvg: document.getElementById("networkSvg"),
        graphCaption: document.getElementById("graphCaption"),
        cityLegend: document.getElementById("cityLegend"),
        matrixSelector: document.getElementById("matrixSelector"),
        matrixSearch: document.getElementById("matrixSearch"),
        matrixSummary: document.getElementById("matrixSummary"),
        matrixTable: document.getElementById("matrixTable")
      };
    }

    initialize() {
      this.populateCityInputs();
      this.renderHeroStats();
      this.renderCityLegend();
      this.renderResults();
      this.renderOptimalSummary();
      this.updateActionButtons();
      this.renderGraph();
      this.renderMatrix();
      this.bindEvents();
      this.setSummaryMessage("Seleccione dos ciudades distintas para iniciar el análisis.");
    }

    bindEvents() {
      this.dom.enterButton.addEventListener("click", () => this.enterApp());

      this.dom.queryForm.addEventListener("submit", (event) => {
        event.preventDefault();
        this.runQuery();
      });

      this.dom.swapCities.addEventListener("click", () => this.swapCities());
      this.dom.clearQuery.addEventListener("click", () => this.resetQuery());
      this.dom.routeForm.addEventListener("submit", (event) => this.handleAddRouteSubmit(event));
      this.dom.showDirect.addEventListener("click", () => this.highlightRoute("direct"));
      this.dom.showOneStop.addEventListener("click", () => this.highlightRoute("oneStop"));
      this.dom.showTwoStops.addEventListener("click", () => this.highlightRoute("twoStops"));
      this.dom.showOptimal.addEventListener("click", () => this.highlightRoute("optimal"));
      this.dom.resetGraph.addEventListener("click", () => {
        this.state.highlightedPath = null;
        this.state.activeHighlightKind = null;
        this.state.oneStopIndex = 0;
        this.state.twoStopIndex = 0;
        this.state.optimalIndex = 0;
        this.renderGraph();
        this.renderOptimalSummary();
      });
      this.dom.optimalPrev.addEventListener("click", () => this.shiftOptimalPanel(-1));
      this.dom.optimalNext.addEventListener("click", () => this.shiftOptimalPanel(1));
      this.dom.optimalTrack.addEventListener("click", (event) => {
        const card = event.target.closest("[data-optimal-index]");
        if (!card) return;
        this.selectOptimalRouteByIndex(Number(card.dataset.optimalIndex), true);
      });
      this.dom.matrixSearch.addEventListener("input", () => this.renderMatrix());

      this.dom.matrixSelector.addEventListener("click", (event) => {
        const button = event.target.closest("button[data-matrix]");
        if (!button) return;

        this.state.activeMatrixKey = button.dataset.matrix;
        [...this.dom.matrixSelector.querySelectorAll("button")].forEach((item) => {
          item.classList.toggle("active", item === button);
        });
        this.renderMatrix();
      });
    }

    enterApp() {
      this.dom.splashScreen.classList.add("is-hidden");
      this.dom.appShell.classList.remove("is-hidden");
      this.dom.appShell.setAttribute("aria-hidden", "false");
    }

    normalizeText(value) {
      return value
        .normalize("NFD")
        .replace(/\p{Diacritic}/gu, "")
        .replace(/\s+/g, " ")
        .trim()
        .toLowerCase();
    }

    resolveCityName(rawValue) {
      if (!rawValue || !rawValue.trim()) return null;
      const normalized = this.normalizeText(rawValue);
      return this.grafo.getCiudades().find((city) => this.normalizeText(city) === normalized) || null;
    }

    routeToText(route) {
      return route.join(" → ");
    }

    measurePathDistance(route) {
      let total = 0;

      for (let index = 0; index < route.length - 1; index += 1) {
        const from = this.cityNodeByName.get(route[index]);
        const to = this.cityNodeByName.get(route[index + 1]);

        if (!from || !to) {
          continue;
        }

        const deltaX = to.x - from.x;
        const deltaY = to.y - from.y;
        total += Math.sqrt((deltaX ** 2) + (deltaY ** 2));
      }

      return total;
    }

    formatReferenceDistance(routeInfo) {
      const baseDistance = typeof routeInfo.estimatedKm === "number"
        ? routeInfo.estimatedKm
        : Math.round(this.measurePathDistance(routeInfo.path) * 5.2);
      return `${baseDistance} km`;
    }

    resetCycleIndices() {
      this.state.oneStopIndex = 0;
      this.state.twoStopIndex = 0;
      this.state.optimalIndex = 0;
    }

    setSummaryMessage(message, type = "default") {
      this.dom.querySummary.innerHTML = message;
      this.dom.querySummary.className = "status-banner";
      if (type === "error") this.dom.querySummary.classList.add("error");
      if (type === "success") this.dom.querySummary.classList.add("success");
    }

    setRouteFeedback(message, type = "default") {
      this.dom.routeFeedback.innerHTML = message;
      this.dom.routeFeedback.className = "status-banner";
      if (type === "error") this.dom.routeFeedback.classList.add("error");
      if (type === "success") this.dom.routeFeedback.classList.add("success");
    }

    populateCityInputs() {
      const options = [...this.grafo.getCiudades()]
        .sort((a, b) => a.localeCompare(b, "es"))
        .map((city) => `<option value="${city}"></option>`)
        .join("");
      this.dom.cityList.innerHTML = options;
    }

    renderHeroStats() {
      const totalRoutes = this.grafo.getRoutes().length;
      const customRoutes = this.grafo.getRoutes().filter((route) => route.added).length;

      this.dom.heroStats.innerHTML = [
        `<span class="meta-chip">${this.grafo.getCiudades().length} ciudades</span>`,
        `<span class="meta-chip">${this.data.BASE_ROUTES.length} rutas base</span>`,
        `<span class="meta-chip">${totalRoutes} rutas activas</span>`,
        `<span class="meta-chip">${customRoutes} rutas agregadas</span>`
      ].join("");
    }

    renderCityLegend() {
      this.dom.cityLegend.innerHTML = this.grafo.getCityNodes()
        .sort((a, b) => a.id - b.id)
        .map((node) => `<div><strong>[${node.id}]</strong> ${node.name}</div>`)
        .join("");
    }

    buildQueryResult(origin, destination) {

      const direct = this.grafo.existeVueloDirecto(origin, destination);
      const oneStopRoutes = this.grafo.existeUnaEscala(origin, destination)
        ? this.grafo.obtenerRutasUnaEscala(origin, destination)
        : [];
      const twoStopRoutes = this.grafo.existeDosEscalas(origin, destination)
        ? this.grafo.obtenerRutasDosEscalas(origin, destination)
        : [];
      const optimalResult = this.optimizador.buscarRutasOptimas(origin, destination, { maxRutas: 5 });

      return {
        origin,
        destination,
        direct,
        oneStopRoutes,
        twoStopRoutes,
        optimalRoutes: optimalResult.routes || [],
        noConnection: !direct && oneStopRoutes.length === 0 && twoStopRoutes.length === 0
      };
    }

    runQuery() {
      const origin = this.resolveCityName(this.dom.queryOrigin.value);
      const destination = this.resolveCityName(this.dom.queryDestination.value);

      if (!origin || !destination) {
        this.state.currentQuery = null;
        this.state.highlightedPath = null;
        this.state.activeHighlightKind = null;
        this.resetCycleIndices();
        this.state.optimalPanelIndex = 0;
        this.renderResults();
        this.renderOptimalSummary();
        this.updateActionButtons();
        this.renderGraph();
        this.renderMatrix();
        this.setSummaryMessage("Seleccione ciudades válidas de origen y destino.", "error");
        return;
      }

      if (origin === destination) {
        this.state.currentQuery = null;
        this.state.highlightedPath = null;
        this.state.activeHighlightKind = null;
        this.resetCycleIndices();
        this.state.optimalPanelIndex = 0;
        this.renderResults();
        this.renderOptimalSummary();
        this.updateActionButtons();
        this.renderGraph();
        this.renderMatrix();
        this.setSummaryMessage("Seleccione ciudades diferentes para la consulta.", "error");
        return;
      }

      this.dom.queryOrigin.value = origin;
      this.dom.queryDestination.value = destination;

      this.state.currentQuery = this.buildQueryResult(origin, destination);
      this.applyAutomaticHighlight();

      this.renderResults();
      this.renderOptimalSummary();
      this.updateActionButtons();
      this.renderGraph();
      this.renderMatrix();

      const { direct, oneStopRoutes, twoStopRoutes, noConnection } = this.state.currentQuery;
      const chipRow = [
        `<span class="status-chip ${direct ? "ok" : "no"}">A: ${direct ? "si" : "no"}</span>`,
        `<span class="status-chip ${oneStopRoutes.length ? "ok" : "no"}">A²: ${oneStopRoutes.length ? `${oneStopRoutes.length} ruta(s)` : "0 rutas"}</span>`,
        `<span class="status-chip ${twoStopRoutes.length ? "ok" : "no"}">A³: ${twoStopRoutes.length ? `${twoStopRoutes.length} ruta(s)` : "0 rutas"}</span>`
      ].join("");

      if (noConnection) {
        this.setSummaryMessage(
          `No existe conexión entre <strong>${origin}</strong> y <strong>${destination}</strong> en A, A² ni A³.
          <div class="status-chip-row">${chipRow}</div>`,
          "error"
        );
      } else {
        this.setSummaryMessage(
          `Consulta evaluada para <strong>${origin}</strong> → <strong>${destination}</strong>.
          Revise las matrices y el dígrafo para ver cada alternativa.
          <div class="status-chip-row">${chipRow}</div>`,
          "success"
        );
      }
    }

    renderResults() {
      if (!this.state.currentQuery) {
        this.dom.resultCards.innerHTML = `
          <div class="result-card">
            <header>
              <h3>Esperando consulta</h3>
              <span class="badge warn">Sin datos</span>
            </header>
            <div class="result-body">
              <p class="micro-note">
                Ingrese una ciudad de origen y una de destino para mostrar las conexiones directas, con una escala y con dos escalas.
              </p>
            </div>
          </div>
        `;
        return;
      }

      const { origin, destination, direct, oneStopRoutes, twoStopRoutes } = this.state.currentQuery;

      const cards = [
        {
          title: "Matriz A · Vuelo directo",
          found: direct,
          body: direct
            ? `<p class="micro-note">Existe una relación directa entre <strong>${origin}</strong> y <strong>${destination}</strong>.</p>
               <ol class="route-list"><li>${origin} → ${destination}</li></ol>`
            : `<p class="micro-note">No existe vuelo directo entre las ciudades consultadas.</p>`
        },
        {
          title: "Matriz A² · Una escala",
          found: oneStopRoutes.length > 0,
          body: oneStopRoutes.length > 0
            ? `<p class="micro-note">Se encontraron ${oneStopRoutes.length} alternativa(s) con una escala.</p>
               <ol class="route-list">${oneStopRoutes.map((route) => `<li>${this.routeToText(route)}</li>`).join("")}</ol>`
            : `<p class="micro-note">No existe una ruta válida de dos tramos para esta consulta.</p>`
        },
        {
          title: "Matriz A³ · Dos escalas",
          found: twoStopRoutes.length > 0,
          body: twoStopRoutes.length > 0
            ? `<p class="micro-note">Se encontraron ${twoStopRoutes.length} alternativa(s) con dos escalas.</p>
               <ol class="route-list">${twoStopRoutes.map((route) => `<li>${this.routeToText(route)}</li>`).join("")}</ol>`
            : `<p class="micro-note">No existe una ruta válida de tres tramos para esta consulta.</p>`
        }
      ];

      this.dom.resultCards.innerHTML = cards
        .map(
          (card) => `
            <article class="result-card">
              <header>
                <h3>${card.title}</h3>
                <span class="badge ${card.found ? "ok" : "no"}">${card.found ? "Encontrado" : "Sin conexión"}</span>
              </header>
              <div class="result-body">${card.body}</div>
            </article>
          `
        )
        .join("");
    }

    scrollOptimalPanelToIndex(index, smooth = true) {
      const cards = [...this.dom.optimalTrack.querySelectorAll("[data-optimal-index]")];
      const targetCard = cards[index];

      if (!targetCard) {
        return;
      }

      targetCard.scrollIntoView({
        behavior: smooth ? "smooth" : "auto",
        block: "nearest",
        inline: "start"
      });
    }

    syncOptimalPanelControls(totalRoutes) {
      const disabled = totalRoutes <= 1;
      this.dom.optimalPrev.disabled = disabled || this.state.optimalPanelIndex <= 0;
      this.dom.optimalNext.disabled = disabled || this.state.optimalPanelIndex >= (totalRoutes - 1);
    }

    shiftOptimalPanel(delta) {
      if (!this.state.currentQuery || this.state.currentQuery.optimalRoutes.length === 0) {
        return;
      }

      const totalRoutes = this.state.currentQuery.optimalRoutes.length;
      const nextIndex = Math.max(0, Math.min(totalRoutes - 1, this.state.optimalPanelIndex + delta));

      this.state.optimalPanelIndex = nextIndex;
      this.scrollOptimalPanelToIndex(nextIndex);
      this.syncOptimalPanelControls(totalRoutes);
    }

    selectOptimalRouteByIndex(index, fromPanel = false) {
      if (!this.state.currentQuery || this.state.currentQuery.optimalRoutes.length === 0) {
        return;
      }

      const totalRoutes = this.state.currentQuery.optimalRoutes.length;
      const safeIndex = Math.max(0, Math.min(totalRoutes - 1, index));
      const route = this.state.currentQuery.optimalRoutes[safeIndex];

      if (!route || !this.isValidPath(route.path)) {
        return;
      }

      this.state.highlightedPath = { kind: "optimal", legs: route.path };
      this.state.activeHighlightKind = "optimal";
      this.state.optimalIndex = (safeIndex + 1) % totalRoutes;
      this.state.optimalPanelIndex = safeIndex;

      if (!fromPanel) {
        this.scrollOptimalPanelToIndex(safeIndex);
      }

      this.renderOptimalSummary();
      this.renderGraph();
    }

    renderOptimalSummary() {
      if (!this.state.currentQuery) {
        this.dom.optimalSummaryText.textContent = "Aquí aparecerán hasta 5 rutas sugeridas, ordenadas de la más conveniente a la menos conveniente.";
        this.dom.optimalTrack.innerHTML = `
          <div class="optimal-empty">
            Ingrese una ciudad de origen y una de destino para ver varias rutas óptimas y compararlas en este panel.
          </div>
        `;
        this.syncOptimalPanelControls(0);
        return;
      }

      const routes = this.state.currentQuery.optimalRoutes.slice(0, 5);

      if (!routes.length) {
        this.dom.optimalSummaryText.textContent = "No se encontraron rutas óptimas adicionales para esta consulta.";
        this.dom.optimalTrack.innerHTML = `
          <div class="optimal-empty">
            No existe una ruta recomendada dentro del rango evaluado para esta combinación de ciudades.
          </div>
        `;
        this.syncOptimalPanelControls(0);
        return;
      }

      this.dom.optimalSummaryText.textContent = "Las rutas se muestran de izquierda a derecha desde la más conveniente hasta la menos conveniente.";

      this.dom.optimalTrack.innerHTML = routes.map((route, index) => {
        const isActive = this.state.activeHighlightKind === "optimal" &&
          this.state.highlightedPath &&
          this.state.highlightedPath.kind === "optimal" &&
          this.routeToText(this.state.highlightedPath.legs) === this.routeToText(route.path);
        const distanceLabel = this.formatReferenceDistance(route);

        return `
          <article class="optimal-card ${isActive ? "is-active" : ""}" data-optimal-index="${index}">
            <div class="optimal-card-top">
              <span class="optimal-rank">#${index + 1}</span>
              <span class="badge ${route.quality.key === "descartable" ? "warn" : "ok"}">${route.quality.label}</span>
            </div>
            <h4>${route.routeKind === "directa" ? "Ruta directa" : route.routeKind === "una-escala" ? "Ruta con 1 escala" : "Ruta con 2 escalas"}</h4>
            <p class="optimal-path">${route.path.join(" → ")}</p>
            <div class="optimal-meta">
              <div class="optimal-meta-item">
                <span class="optimal-meta-label">Escalas</span>
                <span class="optimal-meta-value">${route.stops}</span>
              </div>
              <div class="optimal-meta-item">
                <span class="optimal-meta-label">Distancia</span>
                <span class="optimal-meta-value">${distanceLabel}</span>
              </div>
              <div class="optimal-meta-item">
                <span class="optimal-meta-label">Conexión clave</span>
                <span class="optimal-meta-value">${route.direct ? "Sin escalas" : route.path.slice(1, -1).join(" · ")}</span>
              </div>
            </div>
            <p class="optimal-card-note">${route.explanation}. Haga clic en esta tarjeta para verla en el dígrafo.</p>
          </article>
        `;
      }).join("");

      this.syncOptimalPanelControls(routes.length);
      requestAnimationFrame(() => this.scrollOptimalPanelToIndex(this.state.optimalPanelIndex, false));
    }

    updateActionButtons() {
      const query = this.state.currentQuery;

      this.dom.showDirect.disabled = !query || !query.direct;
      this.dom.showOneStop.disabled = !query || query.oneStopRoutes.length === 0;
      this.dom.showTwoStops.disabled = !query || query.twoStopRoutes.length === 0;
      this.dom.showOptimal.disabled = !query || query.optimalRoutes.length === 0;

      this.dom.showDirect.textContent = query && query.direct ? "Directo (1)" : "Directo";
      this.dom.showOneStop.textContent = query ? `1 Escala (${query.oneStopRoutes.length})` : "1 Escala";
      this.dom.showTwoStops.textContent = query ? `2 Escalas (${query.twoStopRoutes.length})` : "2 Escalas";
      this.dom.showOptimal.textContent = query && query.optimalRoutes.length
        ? `Ruta óptima (${query.optimalRoutes.length})`
        : "Ruta óptima";
    }

    routeExists(origen, destino) {
      return this.grafo.existeVueloDirecto(origen, destino);
    }

    isValidPath(legs) {
      if (!Array.isArray(legs) || legs.length < 2) {
        return false;
      }

      for (let index = 0; index < legs.length - 1; index += 1) {
        if (!this.routeExists(legs[index], legs[index + 1])) {
          return false;
        }
      }

      return true;
    }

    getRenderableHighlightedPath() {
      if (!this.state.highlightedPath) {
        return null;
      }

      if (!this.isValidPath(this.state.highlightedPath.legs)) {
        this.state.highlightedPath = null;
        this.state.activeHighlightKind = null;
        return null;
      }

      return this.state.highlightedPath;
    }

    buildAutomaticHighlight() {
      if (!this.state.currentQuery) {
        return null;
      }

      const { origin, destination, direct, oneStopRoutes, twoStopRoutes } = this.state.currentQuery;

      if (direct) {
        return { kind: "direct", legs: [origin, destination] };
      }

      if (oneStopRoutes.length > 0) {
        return { kind: "oneStop", legs: oneStopRoutes[0] };
      }

      if (twoStopRoutes.length > 0) {
        return { kind: "twoStops", legs: twoStopRoutes[0] };
      }

      return null;
    }

    applyAutomaticHighlight() {
      const automaticHighlight = this.buildAutomaticHighlight();

      this.state.highlightedPath = automaticHighlight;
      this.state.activeHighlightKind = automaticHighlight ? automaticHighlight.kind : null;
      this.state.oneStopIndex = automaticHighlight && automaticHighlight.kind === "oneStop"
        ? Math.min(1, Math.max(0, this.state.currentQuery.oneStopRoutes.length - 1))
        : 0;
      this.state.twoStopIndex = automaticHighlight && automaticHighlight.kind === "twoStops"
        ? Math.min(1, Math.max(0, this.state.currentQuery.twoStopRoutes.length - 1))
        : 0;
      this.state.optimalIndex = 0;
      this.state.optimalPanelIndex = 0;
    }

    buildMarkerDefs() {
      /*
       * --------------------------------------------------------
       * FLECHAS SVG
       * --------------------------------------------------------
       * Se mantienen proporciones finas para que las aristas y
       * puntas se vean limpias dentro de la interfaz original.
       * --------------------------------------------------------
       */
      return `
        <defs>
          <marker id="arrow-queryDirect" viewBox="0 0 6 6" refX="5.15" refY="3" markerWidth="5.4" markerHeight="5.4" orient="auto" markerUnits="userSpaceOnUse">
            <path d="M 0 0 L 6 3 L 0 6 z" fill="${this.queryStyles.direct.color}"></path>
          </marker>
          <marker id="arrow-queryOne" viewBox="0 0 6 6" refX="5.15" refY="3" markerWidth="5.4" markerHeight="5.4" orient="auto" markerUnits="userSpaceOnUse">
            <path d="M 0 0 L 6 3 L 0 6 z" fill="${this.queryStyles.oneStop.color}"></path>
          </marker>
          <marker id="arrow-queryTwo" viewBox="0 0 6 6" refX="5.15" refY="3" markerWidth="5.4" markerHeight="5.4" orient="auto" markerUnits="userSpaceOnUse">
            <path d="M 0 0 L 6 3 L 0 6 z" fill="${this.queryStyles.twoStops.color}"></path>
          </marker>
          <marker id="arrow-queryCustom" viewBox="0 0 6 6" refX="5.15" refY="3" markerWidth="5.4" markerHeight="5.4" orient="auto" markerUnits="userSpaceOnUse">
            <path d="M 0 0 L 6 3 L 0 6 z" fill="${this.queryStyles.custom.color}"></path>
          </marker>
          <marker id="arrow-queryOptimal" viewBox="0 0 6 6" refX="5.15" refY="3" markerWidth="5.4" markerHeight="5.4" orient="auto" markerUnits="userSpaceOnUse">
            <path d="M 0 0 L 6 3 L 0 6 z" fill="${this.queryStyles.optimal.color}"></path>
          </marker>
          <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="1.8" result="blur"></feGaussianBlur>
            <feMerge>
              <feMergeNode in="blur"></feMergeNode>
              <feMergeNode in="SourceGraphic"></feMergeNode>
            </feMerge>
          </filter>
        </defs>
      `;
    }

    computeEdgeGeometry(fromNode, toNode, startPadding = 12, endPadding = 14) {
      const x1 = fromNode.x + 10;
      const y1 = fromNode.y + 10;
      const x2 = toNode.x + 10;
      const y2 = toNode.y + 10;
      const dx = x2 - x1;
      const dy = y2 - y1;
      const length = Math.sqrt((dx ** 2) + (dy ** 2)) || 1;
      const ux = dx / length;
      const uy = dy / length;

      return {
        x1: x1 + (ux * startPadding),
        y1: y1 + (uy * startPadding),
        x2: x2 - (ux * endPadding),
        y2: y2 - (uy * endPadding)
      };
    }

    renderGraph() {
      const queryNodes = new Set();
      const highlightNodes = new Set();
      const highlightedPath = this.getRenderableHighlightedPath();

      if (this.state.currentQuery) {
        queryNodes.add(this.state.currentQuery.origin);
        queryNodes.add(this.state.currentQuery.destination);
      }

      if (highlightedPath) {
        highlightedPath.legs.forEach((city) => highlightNodes.add(city));
      }

      const baseLines = this.grafo.getRoutes().filter((route) => (
        this.cityNodeByName.has(route.from) &&
        this.cityNodeByName.has(route.to) &&
        this.routeExists(route.from, route.to)
      )).map((route) => {
        const from = this.cityNodeByName.get(route.from);
        const to = this.cityNodeByName.get(route.to);
        const geometry = this.computeEdgeGeometry(
          from,
          to,
          route.added ? 12.5 : 11.5,
          route.added ? 12.5 : 11.5
        );

        return `
          <line
            x1="${geometry.x1}" y1="${geometry.y1}"
            x2="${geometry.x2}" y2="${geometry.y2}"
            stroke="${route.added ? "#8ba0b3" : "#b4c1cd"}"
            stroke-width="${route.added ? 1.9 : 1.5}"
            stroke-linecap="round"
            stroke-opacity="${route.added ? 0.92 : 0.72}"
            vector-effect="non-scaling-stroke"
            shape-rendering="geometricPrecision"
          >
            <title>${route.from} → ${route.to}</title>
          </line>
        `;
      }).join("");

      const highlightedLines = highlightedPath
        ? highlightedPath.legs.slice(0, -1).map((city, index) => {
            const from = this.cityNodeByName.get(city);
            const to = this.cityNodeByName.get(highlightedPath.legs[index + 1]);
            const geometry = this.computeEdgeGeometry(from, to, 13, 17);
            const style = this.queryStyles[highlightedPath.kind];
            return `
              <line
                x1="${geometry.x1}" y1="${geometry.y1}"
                x2="${geometry.x2}" y2="${geometry.y2}"
                stroke="${style.color}"
                stroke-width="2.35"
                stroke-linecap="round"
                stroke-opacity="0.98"
                marker-end="url(#arrow-${style.marker})"
                filter="url(#glow)"
                vector-effect="non-scaling-stroke"
                shape-rendering="geometricPrecision"
              ></line>
            `;
          }).join("")
        : "";

      const nodes = this.grafo.getCityNodes().map((node) => {
        const isHub = this.data.HUBS.includes(node.name);
        const isQueryNode = queryNodes.has(node.name);
        const isHighlighted = highlightNodes.has(node.name);

        const fill = isHighlighted
          ? "#fff7ec"
          : isHub
            ? "#e7f8ff"
            : "#ffffff";

        const stroke = isHighlighted
          ? "#2b78e4"
          : isQueryNode
            ? "#cb4d55"
            : isHub
              ? "#1c7d8c"
              : "#173148";

        return `
          <g transform="translate(${node.x}, ${node.y})">
            <circle
              cx="10"
              cy="10"
              r="${isHighlighted ? 13 : 11.2}"
              fill="${fill}"
              stroke="${stroke}"
              stroke-width="${isHighlighted || isQueryNode ? 2.8 : 1.8}"
              ${isHighlighted ? 'filter="url(#glow)"' : ""}
            ></circle>
            <text
              x="10"
              y="13.6"
              text-anchor="middle"
              font-size="${node.id >= 10 ? 8.4 : 10.2}"
              font-weight="700"
              fill="#163046"
            >${node.id}</text>
            <title>[${node.id}] ${node.name}</title>
          </g>
        `;
      }).join("");

      this.dom.networkSvg.innerHTML = `
        ${this.buildMarkerDefs()}
        <rect x="0" y="0" width="620" height="660" rx="24" fill="transparent"></rect>
        <g>${baseLines}</g>
        <g>${highlightedLines}</g>
        <g>${nodes}</g>
      `;

      if (highlightedPath) {
        this.dom.graphCaption.innerHTML = `<strong>Ruta resaltada:</strong> ${this.routeToText(highlightedPath.legs)}`;
      } else if (this.state.currentQuery) {
        this.dom.graphCaption.innerHTML = `
          Consulta activa: <strong>${this.state.currentQuery.origin}</strong> → <strong>${this.state.currentQuery.destination}</strong>.
          Use los botones para cambiar el trazado resaltado.
        `;
      } else {
        this.dom.graphCaption.textContent = "Se muestra la red completa. Use la consulta para resaltar rutas específicas.";
      }
    }

    renderMatrixSummary() {
      const labels = {
        A: "A · vuelos directos",
        A2: "A² · rutas con una escala",
        A3: "A³ · rutas con dos escalas"
      };

      const matrix = this.grafo.getMatriz(this.state.activeMatrixKey);
      const totalOnes = matrix.contarRelaciones();
      const query = this.state.currentQuery;
      const searchTarget = this.resolveCityName(this.dom.matrixSearch.value);

      const parts = [
        `<strong>Matriz visible:</strong> ${labels[this.state.activeMatrixKey]}`,
        `<span>Total de relaciones activas: <strong>${totalOnes}</strong></span>`
      ];

      if (query) {
        parts.push(`<span>Fila resaltada: <strong>${query.origin}</strong></span>`);
        parts.push(`<span>Columna resaltada: <strong>${query.destination}</strong></span>`);
      }

      if (searchTarget) {
        parts.push(`<span>Búsqueda localizada: <strong>${searchTarget}</strong></span>`);
      }

      this.dom.matrixSummary.innerHTML = parts.join("");
    }

    renderMatrix() {
      const matrix = this.grafo.getMatrizComoArray(this.state.activeMatrixKey);
      if (!matrix.length) return;

      const cities = this.grafo.getCiudades();
      const query = this.state.currentQuery;
      const originIndex = query ? cities.indexOf(query.origin) : -1;
      const destinationIndex = query ? cities.indexOf(query.destination) : -1;
      const searchedCity = this.resolveCityName(this.dom.matrixSearch.value);
      const searchedIndex = searchedCity ? cities.indexOf(searchedCity) : -1;

      const headerCells = cities.map((city, index) => {
        const node = this.cityNodeByName.get(city);
        const isColumnFocus = index === destinationIndex || index === searchedIndex;
        return `
          <th class="${isColumnFocus ? "col-focus" : ""}" title="${city}">
            <span class="matrix-header-code">[${node.id}]</span>
            <span class="matrix-header-name">${city}</span>
          </th>
        `;
      }).join("");

      const bodyRows = matrix.map((row, rowIndex) => {
        const city = cities[rowIndex];
        const node = this.cityNodeByName.get(city);
        const isRowFocus = rowIndex === originIndex || rowIndex === searchedIndex;

        const cells = row.map((value, columnIndex) => {
          const classNames = [value === 1 ? "one" : "zero"];
          if (rowIndex === originIndex || rowIndex === searchedIndex) classNames.push("row-focus");
          if (columnIndex === destinationIndex || columnIndex === searchedIndex) classNames.push("col-focus");
          if (rowIndex === originIndex && columnIndex === destinationIndex) classNames.push("target-focus");
          return `<td class="${classNames.join(" ")}">${value}</td>`;
        }).join("");

        return `
          <tr>
            <th class="${isRowFocus ? "row-focus" : ""}" title="${city}">
              <span class="matrix-header-code">[${node.id}]</span>
              <span class="matrix-header-name">${city}</span>
            </th>
            ${cells}
          </tr>
        `;
      }).join("");

      this.dom.matrixTable.innerHTML = `
        <thead>
          <tr>
            <th class="corner">Ciudad / Ciudad</th>
            ${headerCells}
          </tr>
        </thead>
        <tbody>
          ${bodyRows}
        </tbody>
      `;

      this.renderMatrixSummary();
    }

    highlightRoute(kind) {
      if (!this.state.currentQuery) return;

      const switchingKind = this.state.activeHighlightKind !== kind;

      if (switchingKind) {
        this.resetCycleIndices();
      }

      this.state.highlightedPath = null;

      if (kind === "direct") {
        if (!this.state.currentQuery.direct) return;
        this.state.highlightedPath = {
          kind,
          legs: [this.state.currentQuery.origin, this.state.currentQuery.destination]
        };
        this.state.activeHighlightKind = "direct";
      }

      if (kind === "oneStop") {
        const routes = this.state.currentQuery.oneStopRoutes;
        if (!routes.length) return;
        const displayIndex = switchingKind ? 0 : (this.state.oneStopIndex % routes.length);
        const route = routes[displayIndex];
        this.state.highlightedPath = { kind, legs: route };
        this.state.oneStopIndex = (displayIndex + 1) % routes.length;
        this.state.activeHighlightKind = "oneStop";
      }

      if (kind === "twoStops") {
        const routes = this.state.currentQuery.twoStopRoutes;
        if (!routes.length) return;
        const displayIndex = switchingKind ? 0 : (this.state.twoStopIndex % routes.length);
        const route = routes[displayIndex];
        this.state.highlightedPath = { kind, legs: route };
        this.state.twoStopIndex = (displayIndex + 1) % routes.length;
        this.state.activeHighlightKind = "twoStops";
      }

      if (kind === "optimal") {
        const routes = this.state.currentQuery.optimalRoutes;
        if (!routes.length) return;
        const displayIndex = switchingKind ? 0 : (this.state.optimalIndex % routes.length);
        const route = routes[displayIndex];

        this.state.highlightedPath = { kind, legs: route.path };
        this.state.optimalIndex = (displayIndex + 1) % routes.length;
        this.state.optimalPanelIndex = displayIndex;
        this.state.activeHighlightKind = "optimal";
      }

      if (!this.getRenderableHighlightedPath()) {
        return;
      }

      this.renderOptimalSummary();
      this.renderGraph();
    }

    resetQuery() {
      this.dom.queryOrigin.value = "";
      this.dom.queryDestination.value = "";
      this.state.currentQuery = null;
      this.state.highlightedPath = null;
      this.state.activeHighlightKind = null;
      this.resetCycleIndices();
      this.state.optimalPanelIndex = 0;
      this.renderResults();
      this.renderOptimalSummary();
      this.updateActionButtons();
      this.renderGraph();
      this.renderMatrix();
      this.setSummaryMessage("Consulta limpiada. Puede iniciar una nueva evaluación.");
    }

    swapCities() {
      const origin = this.dom.queryOrigin.value;
      this.dom.queryOrigin.value = this.dom.queryDestination.value;
      this.dom.queryDestination.value = origin;
    }

    handleAddRouteSubmit(event) {
      event.preventDefault();

      const origin = this.resolveCityName(this.dom.routeOrigin.value);
      const destination = this.resolveCityName(this.dom.routeDestination.value);

      if (!origin || !destination) {
        this.setRouteFeedback("Seleccione ciudades válidas para agregar la ruta.", "error");
        return;
      }

      if (origin === destination) {
        this.setRouteFeedback("La ciudad de origen y destino deben ser diferentes.", "error");
        return;
      }

      this.dom.routeOrigin.value = origin;
      this.dom.routeDestination.value = destination;

      const added = this.grafo.agregarRuta(origin, destination, "Personalizada", true);

      if (!added) {
        this.state.highlightedPath = {
          kind: "custom",
          legs: [origin, destination]
        };
        this.state.activeHighlightKind = "custom";
        this.renderGraph();
        this.setRouteFeedback("La ruta ya existía en la matriz; no fue necesario agregarla otra vez.", "success");
        return;
      }

      this.renderHeroStats();

      if (this.state.currentQuery) {
        const { origin: queryOrigin, destination: queryDestination } = this.state.currentQuery;
        this.dom.queryOrigin.value = queryOrigin;
        this.dom.queryDestination.value = queryDestination;
        this.runQuery();
      } else {
        this.renderResults();
        this.renderOptimalSummary();
        this.updateActionButtons();
        this.renderMatrix();
      }

      this.state.highlightedPath = {
        kind: "custom",
        legs: [origin, destination]
      };
      this.state.activeHighlightKind = "custom";
      this.renderGraph();

      this.setRouteFeedback(
        `Ruta agregada con éxito: ${origin} → ${destination}. La matriz y el dígrafo ya fueron actualizados.`,
        "success"
      );
    }
  }

  window.PlaNetUI = {
    ControladorPlaNetUI
  };
})();
