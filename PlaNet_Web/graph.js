(function () {
  "use strict";

  class CiudadStore {

    constructor(capacidadMaxima) {
      this.capacidadMaxima = capacidadMaxima;
      this.lista = [];
    }

    agregarCiudad(nombre) {
      if (this.existeCiudad(nombre)) return;
      if (this.lista.length >= this.capacidadMaxima) return;
      this.lista.push(nombre);
    }

    buscarIndiceDeCiudad(nombre) {
      return this.lista.indexOf(nombre);
    }

    existeCiudad(nombre) {
      return this.buscarIndiceDeCiudad(nombre) !== -1;
    }

    getSegunIndice(indice) {
      return this.lista[indice];
    }

    getCantidad() {
      return this.lista.length;
    }

    getTodas() {
      return [...this.lista];
    }
  }

  class MatrizBinaria {

    constructor(size) {
      this.size = size;
      this.datos = Array.from({ length: size }, () => Array(size).fill(0));
    }

    setBinario(i, j, valor) {
      this.datos[i][j] = valor;
    }

    getBinario(i, j) {
      return this.datos[i][j];
    }

    getSize() {
      return this.size;
    }

    clonar() {
      const copia = new MatrizBinaria(this.size);
      for (let i = 0; i < this.size; i += 1) {
        for (let j = 0; j < this.size; j += 1) {
          copia.datos[i][j] = this.datos[i][j];
        }
      }
      return copia;
    }

    toArray() {
      return this.datos.map((fila) => fila.slice());
    }

    contarRelaciones() {
      return this.datos.reduce(
        (acumulado, fila) => acumulado + fila.reduce((filaAcumulada, valor) => filaAcumulada + valor, 0),
        0
      );
    }

    multiplicacionDeBinarios(otraMatriz) {
      /*
       * --------------------------------------------------------
       * MULTIPLICACIÓN BOOLEANA
       * --------------------------------------------------------
       *
       * Si A y B son matrices booleanas:
       * C[i][j] = OR para todo k de (A[i][k] AND B[k][j])
       *
       * - A[i][k] = existe vuelo de i a k
       * - B[k][j] = existe vuelo de k a j
       * - Entonces C[i][j] = existe al menos un intermediario k
       *   que conecte i con j
       *
       * --------------------------------------------------------
       */
      const resultado = new MatrizBinaria(this.size);

      for (let i = 0; i < this.size; i += 1) {
        for (let j = 0; j < this.size; j += 1) {
          for (let k = 0; k < this.size; k += 1) {
            resultado.datos[i][j] =
              resultado.datos[i][j] | (this.datos[i][k] & otraMatriz.datos[k][j]);

            if (resultado.datos[i][j] === 1) {
              break;
            }
          }
        }
      }

      return resultado;
    }

    elevarMatriz(nPotencia) {
      /*
       * --------------------------------------------------------
       * POTENCIACIÓN DE MATRIZ BOOLEANA
       * --------------------------------------------------------
       * - A^1 = A
       * - A^2 = A * A
       * - A^3 = A^2 * A
       *
       * --------------------------------------------------------
       */
      if (nPotencia <= 0) return null;
      if (nPotencia === 1) return this.clonar();

      let matrizElevada = this.multiplicacionDeBinarios(this);

      for (let paso = 2; paso < nPotencia; paso += 1) {
        const temporal = matrizElevada.multiplicacionDeBinarios(this);
        let matrizEstable = true;

        for (let i = 0; i < this.size; i += 1) {
          for (let j = 0; j < this.size; j += 1) {
            if (matrizElevada.datos[i][j] !== temporal.datos[i][j]) {
              matrizEstable = false;
              break;
            }
          }

          if (!matrizEstable) break;
        }

        if (matrizEstable) {
          break;
        }

        matrizElevada = temporal;
      }

      return matrizElevada;
    }
  }

  class GrafoAereo {
    /*
     * ----------------------------------------------------------
     * Esta clase:
     * - registra ciudades
     * - registra rutas
     * - construye la matriz de adyacencia
     * - calcula A, A² y A³
     * - responde consultas de vuelo directo, una escala y dos escalas
     * ----------------------------------------------------------
     */
    constructor(cityNodes, baseRoutes) {
      this.cityNodes = cityNodes.map((node) => ({ ...node }));
      this.ciudades = new CiudadStore(cityNodes.length + 20);
      this.routes = [];
      this.matriz = new MatrizBinaria(this.cityNodes.length);
      this.matrizA2 = new MatrizBinaria(this.cityNodes.length);
      this.matrizA3 = new MatrizBinaria(this.cityNodes.length);
      this.indicesPorNombre = new Map();

      this.cityNodes.forEach((node) => this.agregarNombreCiudad(node.name));
      baseRoutes.forEach((route) => this.agregarRuta(route.from, route.to, route.airline, route.added));
    }

    agregarNombreCiudad(nombre) {
      this.ciudades.agregarCiudad(nombre);
      this.indicesPorNombre = new Map(
        this.ciudades.getTodas().map((ciudad, indice) => [ciudad, indice])
      );
    }

    agregarRuta(origen, destino, airline = "Personalizada", added = true) {
      if (!this.ciudades.existeCiudad(origen) || !this.ciudades.existeCiudad(destino)) {
        return false;
      }

      const yaExiste = this.routes.some(
        (route) => route.from === origen && route.to === destino
      );

      if (yaExiste) {
        return false;
      }

      this.routes.push({
        from: origen,
        to: destino,
        airline,
        added: Boolean(added)
      });

      this.reconstruirMatrices();
      return true;
    }

    reconstruirMatrices() {
      /*
       * --------------------------------------------------------
       * Cada vez que se agrega una ruta, se vuelve a construir A
       * y luego se derivan A² y A³ para mantener consistencia.
       * --------------------------------------------------------
       */
      this.matriz = new MatrizBinaria(this.ciudades.getCantidad());

      this.routes.forEach((route) => {
        const i = this.buscarIndiceDeCiudad(route.from);
        const j = this.buscarIndiceDeCiudad(route.to);
        if (i !== -1 && j !== -1) {
          this.matriz.setBinario(i, j, 1);
        }
      });

      this.matrizA2 = this.matriz.elevarMatriz(2);
      this.matrizA3 = this.matriz.elevarMatriz(3);
    }

    buscarIndiceDeCiudad(nombre) {
      return this.indicesPorNombre.has(nombre) ? this.indicesPorNombre.get(nombre) : -1;
    }

    existeVueloDirecto(origen, destino) {
      const i = this.buscarIndiceDeCiudad(origen);
      const j = this.buscarIndiceDeCiudad(destino);
      if (i === -1 || j === -1) return false;
      return this.matriz.getBinario(i, j) === 1;
    }

    obtenerRutasUnaEscala(origen, destino) {
      const i = this.buscarIndiceDeCiudad(origen);
      const j = this.buscarIndiceDeCiudad(destino);
      if (i === -1 || j === -1) return [];

      const rutas = [];
      for (let k = 0; k < this.ciudades.getCantidad(); k += 1) {
        if (
          this.matriz.getBinario(i, k) === 1 &&
          this.matriz.getBinario(k, j) === 1 &&
          k !== i &&
          k !== j
        ) {
          rutas.push([
            origen,
            this.ciudades.getSegunIndice(k),
            destino
          ]);
        }
      }

      return rutas;
    }

    obtenerRutasDosEscalas(origen, destino) {
      const i = this.buscarIndiceDeCiudad(origen);
      const j = this.buscarIndiceDeCiudad(destino);
      if (i === -1 || j === -1) return [];

      const rutas = [];
      for (let k = 0; k < this.ciudades.getCantidad(); k += 1) {
        for (let q = 0; q < this.ciudades.getCantidad(); q += 1) {
          if (
            this.matriz.getBinario(i, k) === 1 &&
            this.matriz.getBinario(k, q) === 1 &&
            this.matriz.getBinario(q, j) === 1 &&
            i !== k &&
            i !== q &&
            k !== q &&
            k !== j &&
            q !== j
          ) {
            rutas.push([
              origen,
              this.ciudades.getSegunIndice(k),
              this.ciudades.getSegunIndice(q),
              destino
            ]);
          }
        }
      }

      return rutas;
    }

    existeUnaEscala(origen, destino) {
      const i = this.buscarIndiceDeCiudad(origen);
      const j = this.buscarIndiceDeCiudad(destino);
      if (i === -1 || j === -1) return false;
      if (this.matrizA2.getBinario(i, j) === 0) return false;
      return this.obtenerRutasUnaEscala(origen, destino).length > 0;
    }

    existeDosEscalas(origen, destino) {
      const i = this.buscarIndiceDeCiudad(origen);
      const j = this.buscarIndiceDeCiudad(destino);
      if (i === -1 || j === -1) return false;
      if (this.matrizA3.getBinario(i, j) === 0) return false;
      return this.obtenerRutasDosEscalas(origen, destino).length > 0;
    }

    obtenerVecinos(nombre) {
      return this.routes
        .filter((route) => route.from === nombre)
        .map((route) => route.to);
    }

    obtenerRutasDesde(nombre) {
      return this.routes.filter((route) => route.from === nombre);
    }

    obtenerCiudadNodo(nombre) {
      return this.cityNodes.find((node) => node.name === nombre) || null;
    }

    getMatriz(matrizKey = "A") {
      if (matrizKey === "A2") return this.matrizA2;
      if (matrizKey === "A3") return this.matrizA3;
      return this.matriz;
    }

    getMatrizComoArray(matrizKey = "A") {
      return this.getMatriz(matrizKey).toArray();
    }

    getCiudades() {
      return this.ciudades.getTodas();
    }

    getCityNodes() {
      return this.cityNodes.map((node) => ({ ...node }));
    }

    getRoutes() {
      return this.routes.map((route) => ({ ...route }));
    }
  }

  window.PlaNetGraph = {
    CiudadStore,
    MatrizBinaria,
    GrafoAereo
  };
})();
