(function () {
  "use strict";

  class OptimizadorRutas {
    constructor(grafo, data) {
      this.grafo = grafo;
      this.data = data;
      this.cityNodeByName = new Map(
        grafo.getCityNodes().map((node) => [node.name, node])
      );
      this.hubs = new Set(data.HUBS);
    }

    normalizarNombreCiudad(nombre) {
      return this.grafo.getCiudades().find((city) => city === nombre) || null;
    }

    distanciaEntreCiudades(origen, destino) {
      const nodoOrigen = this.cityNodeByName.get(origen);
      const nodoDestino = this.cityNodeByName.get(destino);

      if (!nodoOrigen || !nodoDestino) return Number.POSITIVE_INFINITY;

      const deltaX = nodoDestino.x - nodoOrigen.x;
      const deltaY = nodoDestino.y - nodoOrigen.y;
      return Math.sqrt((deltaX ** 2) + (deltaY ** 2));
    }

    distanciaTotalCamino(camino) {
      let total = 0;

      for (let indice = 0; indice < camino.length - 1; indice += 1) {
        total += this.distanciaEntreCiudades(camino[indice], camino[indice + 1]);
      }

      return total;
    }

    calcularKilometrosEstimados(camino) {
      const distanciaBase = this.distanciaTotalCamino(camino);
      let saltosRegionales = 0;
      let cruzaEuropa = false;
      let cruzaCaribe = false;

      for (let indice = 0; indice < camino.length - 1; indice += 1) {
        const ciudadActual = camino[indice];
        const ciudadSiguiente = camino[indice + 1];
        const regionActual = this.data.REGION_BY_CITY[ciudadActual];
        const regionSiguiente = this.data.REGION_BY_CITY[ciudadSiguiente];
        const etapaActual = this.obtenerEtapaRegional(ciudadActual);
        const etapaSiguiente = this.obtenerEtapaRegional(ciudadSiguiente);

        saltosRegionales += Math.abs(etapaSiguiente - etapaActual);

        if ((regionActual === "Europa" && regionSiguiente !== "Europa") ||
          (regionSiguiente === "Europa" && regionActual !== "Europa")) {
          cruzaEuropa = true;
        }

        if ((regionActual === "Caribe" && regionSiguiente !== "Caribe") ||
          (regionSiguiente === "Caribe" && regionActual !== "Caribe")) {
          cruzaCaribe = true;
        }
      }

      let kilometros = (distanciaBase * 5.2) + (saltosRegionales * 180);

      if (cruzaCaribe) {
        kilometros += 320;
      }

      if (cruzaEuropa) {
        kilometros += 2900;
      }

      return Math.round(kilometros);
    }

    obtenerEtapaRegional(ciudad) {
      const region = this.data.REGION_BY_CITY[ciudad];
      return typeof this.data.REGION_STAGE[region] === "number"
        ? this.data.REGION_STAGE[region]
        : 0;
    }

    ordenarVecinosSegunDestino(vecinos, destino) {

      return [...vecinos].sort((a, b) => {
        const gapA = Math.abs(this.obtenerEtapaRegional(destino) - this.obtenerEtapaRegional(a));
        const gapB = Math.abs(this.obtenerEtapaRegional(destino) - this.obtenerEtapaRegional(b));
        const distanciaA = this.distanciaEntreCiudades(a, destino);
        const distanciaB = this.distanciaEntreCiudades(b, destino);
        const hubA = this.hubs.has(a) ? 1 : 0;
        const hubB = this.hubs.has(b) ? 1 : 0;

        if (gapA !== gapB) return gapA - gapB;
        if (distanciaA !== distanciaB) return distanciaA - distanciaB;
        if (hubA !== hubB) return hubB - hubA;
        return a.localeCompare(b, "es");
      });
    }

    construirCandidatosBFS(origen, destino, maxTramos = 3) {
      
      const cola = [[origen]];
      const candidatos = [];

      while (cola.length > 0) {
        const caminoActual = cola.shift();
        const ultimaCiudad = caminoActual[caminoActual.length - 1];
        const tramosActuales = caminoActual.length - 1;

        if (ultimaCiudad === destino && caminoActual.length > 1) {
          candidatos.push(caminoActual);
          continue;
        }

        if (tramosActuales >= maxTramos) {
          continue;
        }

        const vecinos = this.ordenarVecinosSegunDestino(
          this.grafo.obtenerVecinos(ultimaCiudad),
          destino
        );

        vecinos.forEach((vecino) => {
          if (caminoActual.includes(vecino)) {
            return;
          }

          cola.push([...caminoActual, vecino]);
        });
      }

      return candidatos;
    }

    evaluarCamino(camino, destino) {

      const escalas = Math.max(0, camino.length - 2);
      const intermedias = camino.slice(1, -1);
      const kilometrosEstimados = this.calcularKilometrosEstimados(camino);
      const etapaOrigen = this.obtenerEtapaRegional(camino[0]);
      const etapaDestino = this.obtenerEtapaRegional(destino);
      const nodoOrigen = this.cityNodeByName.get(camino[0]);
      const nodoDestino = this.cityNodeByName.get(destino);
      const viajeHaciaNorte = nodoOrigen && nodoDestino ? nodoDestino.y < (nodoOrigen.y - 18) : false;
      const viajeHaciaSur = nodoOrigen && nodoDestino ? nodoDestino.y > (nodoOrigen.y + 18) : false;

      let desviacionesSector = 0;
      let desvioVertical = 0;
      let desvioDistancia = 0;
      let bonificacionHub = 0;

      for (let indice = 0; indice < camino.length - 1; indice += 1) {
        const ciudadActual = camino[indice];
        const siguienteCiudad = camino[indice + 1];
        const etapaActual = this.obtenerEtapaRegional(ciudadActual);
        const etapaSiguiente = this.obtenerEtapaRegional(siguienteCiudad);
        const distanciaActual = this.distanciaEntreCiudades(ciudadActual, destino);
        const distanciaSiguiente = this.distanciaEntreCiudades(siguienteCiudad, destino);
        const nodoActual = this.cityNodeByName.get(ciudadActual);
        const nodoSiguiente = this.cityNodeByName.get(siguienteCiudad);
        const gapAntes = Math.abs(etapaDestino - etapaActual);
        const gapDespues = Math.abs(etapaDestino - etapaSiguiente);

        if (gapDespues > gapAntes) {
          desviacionesSector += (gapDespues - gapAntes);
        }

        if (etapaDestino > etapaOrigen && etapaSiguiente < etapaActual) {
          desviacionesSector += 1;
        }

        if (etapaDestino < etapaOrigen && etapaSiguiente > etapaActual) {
          desviacionesSector += 1;
        }

        if (distanciaSiguiente > distanciaActual + 28) {
          desvioDistancia += 1;
        }

        if (nodoActual && nodoSiguiente) {
          if (viajeHaciaNorte && nodoSiguiente.y > (nodoActual.y + 18)) {
            desvioVertical += 1;
          }

          if (viajeHaciaSur && nodoSiguiente.y < (nodoActual.y - 18)) {
            desvioVertical += 1;
          }
        }
      }

      intermedias.forEach((ciudad) => {
        if (this.hubs.has(ciudad)) {
          bonificacionHub += 1;
        }
      });

      const realismPenalty =
        (desviacionesSector * 1400) +
        (desvioVertical * 1200) +
        (desvioDistancia * 800) -
        (bonificacionHub * 180);

      const score =
        (escalas * 10000) +
        realismPenalty +
        kilometrosEstimados;

      return {
        path: camino,
        stops: escalas,
        direct: escalas === 0,
        routeKind: escalas === 0 ? "directa" : escalas === 1 ? "una-escala" : "dos-escalas",
        estimatedKm: kilometrosEstimados,
        score: Number(score.toFixed(2)),
        realismPenalty,
        sectorDetours: desviacionesSector,
        verticalDetours: desvioVertical,
        distanceDetours: desvioDistancia,
        hubStops: bonificacionHub,
        explanation: this.generarExplicacionHumana(camino),
        quality: this.clasificarCalidad(escalas, realismPenalty)
      };
    }

    clasificarCalidad(escalas, realismPenalty) {
      if (escalas === 0 && realismPenalty <= 0) {
        return { key: "excelente", label: "Excelente" };
      }

      if (escalas <= 1 && realismPenalty <= 500) {
        return { key: "excelente", label: "Excelente" };
      }

      if (escalas <= 1 && realismPenalty <= 1600) {
        return { key: "buena", label: "Buena" };
      }

      if (escalas <= 2 && realismPenalty <= 3200) {
        return { key: "aceptable", label: "Aceptable" };
      }

      return { key: "descartable", label: "Poco recomendable" };
    }

    generarExplicacionHumana(camino) {
      const intermedias = camino.slice(1, -1);
      if (intermedias.length === 0) {
        return "Ruta directa";
      }

      if (intermedias.length === 1) {
        return `1 escala en ${intermedias[0]}`;
      }

      return `2 escalas en ${intermedias[0]} y ${intermedias[1]}`;
    }

    deduplicarRutas(rutasEvaluadas) {
      const vistas = new Set();
      return rutasEvaluadas.filter((ruta) => {
        const firma = ruta.path.join(">");
        if (vistas.has(firma)) return false;
        vistas.add(firma);
        return true;
      });
    }

    ordenarRutasEvaluadas(rutasEvaluadas) {
      return [...rutasEvaluadas].sort((rutaA, rutaB) => {
        if (rutaA.stops !== rutaB.stops) return rutaA.stops - rutaB.stops;
        if (rutaA.realismPenalty !== rutaB.realismPenalty) {
          return rutaA.realismPenalty - rutaB.realismPenalty;
        }
        if (rutaA.estimatedKm !== rutaB.estimatedKm) {
          return rutaA.estimatedKm - rutaB.estimatedKm;
        }
        if (rutaA.score !== rutaB.score) return rutaA.score - rutaB.score;
        return rutaA.path.join(" ").localeCompare(rutaB.path.join(" "), "es");
      });
    }

    buscarRutasOptimas(origen, destino, opciones = {}) {
      const maxTramos = opciones.maxTramos || 3;
      const maxRutas = opciones.maxRutas || 5;

      if (!this.grafo.getCiudades().includes(origen) || !this.grafo.getCiudades().includes(destino)) {
        return {
          origin: origen,
          destination: destino,
          found: false,
          routes: [],
          matrixStatus: null
        };
      }

      if (origen === destino) {
        return {
          origin: origen,
          destination: destino,
          found: false,
          routes: [],
          matrixStatus: null
        };
      }

      const candidatos = this.construirCandidatosBFS(origen, destino, maxTramos);
      const evaluadas = candidatos.map((camino) => this.evaluarCamino(camino, destino));
      const unicas = this.deduplicarRutas(evaluadas);
      const ordenadas = this.ordenarRutasEvaluadas(unicas);
      const realistas = ordenadas.filter((ruta) =>
        ruta.sectorDetours === 0 &&
        ruta.verticalDetours === 0 &&
        ruta.distanceDetours <= 1
      );
      const baseResultado = realistas.length > 0 ? realistas : ordenadas;
      const filtradas = baseResultado.slice(0, maxRutas);

      return {
        origin: origen,
        destination: destino,
        found: filtradas.length > 0,
        routes: filtradas,
        matrixStatus: {
          direct: this.grafo.existeVueloDirecto(origen, destino),
          oneStop: this.grafo.existeUnaEscala(origen, destino),
          twoStops: this.grafo.existeDosEscalas(origen, destino)
        }
      };
    }

    buscarIdaYVuelta(origen, destino) {
      return {
        outbound: this.buscarRutasOptimas(origen, destino),
        inbound: this.buscarRutasOptimas(destino, origen)
      };
    }

    obtenerRutaDestacadaPorCategoria(origen, destino, categoria) {
      const rutas = this.buscarRutasOptimas(origen, destino, { maxRutas: 10 }).routes;

      if (categoria === "directa") {
        return rutas.find((ruta) => ruta.stops === 0) || null;
      }

      if (categoria === "una-escala") {
        return rutas.find((ruta) => ruta.stops === 1) || null;
      }

      if (categoria === "dos-escalas") {
        return rutas.find((ruta) => ruta.stops === 2) || null;
      }

      return null;
    }
  }

  window.PlaNetRoutes = {
    OptimizadorRutas
  };
})();
