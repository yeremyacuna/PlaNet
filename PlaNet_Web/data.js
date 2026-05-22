(function () {
  "use strict";

  const CITY_NODE_ROWS = `
1|Arequipa|160|550
6|Belice|40|80
7|Bogota|440|340
10|Cancun|120|360
11|Caracas|510|40
13|Chiclayo|70|620
14|Ciudad de Guatemala|540|160
15|Ciudad de Mexico|210|560
16|Ciudad de Panama|230|180
18|Cusco|130|620
19|Flores|190|30
21|Guayaquil|30|460
23|Iquitos|30|550
24|Juliaca|100|620
25|La Ceiba|120|30
26|La Habana|65|430
28|Liberia|160|30
29|Lima|85|530
32|Managua|210|130
34|Medellin|300|220
39|Piura|35|620
41|Puerto Maldonado|210|620
43|Quito|105|460
45|Roatan|80|30
47|San Jose de Costa Rica|440|40
49|San Pedro de Sula|310|80
50|San Salvador|50|160
52|Santo Domingo|270|320
53|Tegucigalpa|300|30
54|Trujillo|35|520
2|Armenia|480|610
3|Barcelona|350|620
4|Barrancabermeja|320|540
5|Barranquilla|210|420
8|Bucaramanga|460|120
9|Cali|540|400
12|Cartagena|540|120
17|Cucuta|510|620
20|Florencia|260|570
22|Ibague|250|440
27|Leticia|260|400
30|Londres|410|190
31|Madrid|540|470
33|Manizales|440|620
35|Monteria|160|510
36|Neiva|540|340
37|Pasto|390|230
38|Pereira|540|620
40|Popayan|540|230
42|Punta Cana|400|620
44|Riohacha|150|460
46|San Andres|540|290
48|San Juan|310|620
51|Santa Marta|540|520
55|Tumaco|230|30
56|Valledupar|540|570
57|Villavicencio|540|600
58|Yopal|540|40
  `.trim();

  const ROUTE_ROWS = `
TACA|Arequipa|Lima
TACA|Arequipa|Cusco
TACA|Belice|San Salvador
TACA|Bogota|San Jose de Costa Rica
TACA|Bogota|San Salvador
TACA|Cancun|San Salvador
TACA|Caracas|San Jose de Costa Rica
TACA|Chiclayo|Lima
TACA|Ciudad de Guatemala|San Salvador
TACA|Ciudad de Guatemala|Flores
TACA|Ciudad de Guatemala|San Jose de Costa Rica
TACA|Ciudad de Guatemala|Tegucigalpa
TACA|Ciudad de Guatemala|San Pedro de Sula
TACA|Ciudad de Mexico|San Salvador
TACA|Ciudad de Mexico|Lima
TACA|Ciudad de Mexico|San Jose de Costa Rica
TACA|Ciudad de Panama|San Jose de Costa Rica
TACA|Ciudad de Panama|San Salvador
TACA|Cusco|Lima
TACA|Cusco|Puerto Maldonado
TACA|Cusco|Arequipa
TACA|Flores|Ciudad de Guatemala
TACA|Guayaquil|San Salvador
TACA|Guayaquil|Lima
TACA|Iquitos|Lima
TACA|Juliaca|Lima
TACA|La Ceiba|Tegucigalpa
TACA|La Habana|San Salvador
TACA|Liberia|San Salvador
TACA|Lima|San Salvador
TACA|Lima|Ciudad de Mexico
TACA|Lima|San Jose de Costa Rica
TACA|Lima|Guayaquil
TACA|Lima|Quito
TACA|Lima|Santo Domingo
TACA|Lima|Iquitos
TACA|Lima|Piura
TACA|Lima|Chiclayo
TACA|Lima|Trujillo
TACA|Lima|Cusco
TACA|Lima|Juliaca
TACA|Lima|Arequipa
TACA|Managua|San Salvador
TACA|Managua|San Jose de Costa Rica
TACA|Piura|Lima
TACA|Puerto Maldonado|Cusco
TACA|Quito|San Jose de Costa Rica
TACA|Quito|Lima
TACA|Quito|Medellin
TACA|Quito|San Salvador
TACA|Roatan|San Salvador
TACA|Roatan|San Pedro de Sula
TACA|Roatan|Tegucigalpa
TACA|San Jose de Costa Rica|San Pedro de Sula
TACA|San Jose de Costa Rica|San Salvador
TACA|San Jose de Costa Rica|Managua
TACA|San Jose de Costa Rica|Tegucigalpa
TACA|San Jose de Costa Rica|Ciudad de Panama
TACA|San Jose de Costa Rica|Lima
TACA|San Jose de Costa Rica|Caracas
TACA|San Jose de Costa Rica|Quito
TACA|San Jose de Costa Rica|Ciudad de Guatemala
TACA|San Jose de Costa Rica|Ciudad de Mexico
TACA|San Jose de Costa Rica|Santo Domingo
TACA|San Jose de Costa Rica|Medellin
TACA|San Pedro de Sula|San Salvador
TACA|San Pedro de Sula|Roatan
TACA|San Pedro de Sula|Ciudad de Guatemala
TACA|San Pedro de Sula|Tegucigalpa
TACA|San Salvador|Ciudad de Mexico
TACA|San Salvador|Cancun
TACA|San Salvador|La Habana
TACA|San Salvador|Belice
TACA|San Salvador|Roatan
TACA|San Salvador|San Pedro de Sula
TACA|San Salvador|Managua
TACA|San Salvador|San Jose de Costa Rica
TACA|San Salvador|Ciudad de Panama
TACA|San Salvador|Medellin
TACA|San Salvador|Quito
TACA|San Salvador|Guayaquil
TACA|San Salvador|Lima
TACA|San Salvador|Liberia
TACA|Tegucigalpa|San Jose de Costa Rica
TACA|Tegucigalpa|Ciudad de Guatemala
TACA|Tegucigalpa|Roatan
TACA|Tegucigalpa|La Ceiba
TACA|Trujillo|Lima
Avianca|Armenia|Bogota
Avianca|Barcelona|Bogota
Avianca|Barrancabermeja|Bogota
Avianca|Barranquilla|Bogota
Avianca|Barranquilla|Medellin
Avianca|Barranquilla|Cali
Avianca|Bogota|San Juan
Avianca|Bogota|Punta Cana
Avianca|Bogota|Cancun
Avianca|Bogota|Ciudad de Panama
Avianca|Bogota|Medellin
Avianca|Bogota|Cali
Avianca|Bogota|Madrid
Avianca|Bogota|Barcelona
Avianca|Bogota|Londres
Avianca|Bogota|Riohacha
Avianca|Bogota|Santa Marta
Avianca|Bogota|Barranquilla
Avianca|Bogota|Cartagena
Avianca|Bogota|San Andres
Avianca|Bogota|Valledupar
Avianca|Bogota|Monteria
Avianca|Bogota|Manizales
Avianca|Bogota|Pereira
Avianca|Bogota|Armenia
Avianca|Bogota|Ibague
Avianca|Bogota|Neiva
Avianca|Bogota|Popayan
Avianca|Bogota|Pasto
Avianca|Bogota|Florencia
Avianca|Bogota|Villavicencio
Avianca|Bogota|Yopal
Avianca|Bogota|Leticia
Avianca|Bogota|Barrancabermeja
Avianca|Bogota|Bucaramanga
Avianca|Bogota|Cucuta
Avianca|Bogota|Ciudad de Mexico
Avianca|Bogota|Ciudad de Guatemala
Avianca|Bogota|Santo Domingo
Avianca|Bucaramanga|Bogota
Avianca|Bucaramanga|Medellin
Avianca|Cali|Bogota
Avianca|Cali|Medellin
Avianca|Cali|Cartagena
Avianca|Cali|Pasto
Avianca|Cali|Tumaco
Avianca|Cali|Madrid
Avianca|Cali|Barranquilla
Avianca|Cancun|Bogota
Avianca|Cartagena|Bogota
Avianca|Cartagena|Medellin
Avianca|Cartagena|Cali
Avianca|Ciudad de Guatemala|Bogota
Avianca|Ciudad de Mexico|Bogota
Avianca|Ciudad de Panama|Bogota
Avianca|Cucuta|Bogota
Avianca|Cucuta|Medellin
Avianca|Florencia|Bogota
Avianca|Ibague|Bogota
Avianca|Leticia|Bogota
Avianca|Londres|Bogota
Avianca|Madrid|Bogota
Avianca|Madrid|Medellin
Avianca|Madrid|Cali
Avianca|Manizales|Bogota
Avianca|Medellin|Bogota
Avianca|Medellin|Cali
Avianca|Medellin|Bucaramanga
Avianca|Medellin|Madrid
Avianca|Medellin|Barranquilla
Avianca|Medellin|Cartagena
Avianca|Medellin|Santa Marta
Avianca|Monteria|Bogota
Avianca|Neiva|Bogota
Avianca|Pasto|Bogota
Avianca|Pasto|Cali
Avianca|Pereira|Bogota
Avianca|Popayan|Bogota
Avianca|Punta Cana|Bogota
Avianca|Riohacha|Bogota
Avianca|San Andres|Bogota
Avianca|San Juan|Bogota
Avianca|Santa Marta|Bogota
Avianca|Santa Marta|Medellin
Avianca|Santo Domingo|Bogota
Avianca|Tumaco|Cali
Avianca|Valledupar|Bogota
Avianca|Villavicencio|Bogota
Avianca|Yopal|Bogota
  `.trim();

  const REGION_BY_CITY = {
    Arequipa: "Perú",
    Belice: "Centroamérica",
    Bogota: "Colombia",
    Cancun: "México",
    Caracas: "Venezuela",
    Chiclayo: "Perú",
    "Ciudad de Guatemala": "Centroamérica",
    "Ciudad de Mexico": "México",
    "Ciudad de Panama": "Centroamérica",
    Cusco: "Perú",
    Flores: "Centroamérica",
    Guayaquil: "Ecuador",
    Iquitos: "Perú",
    Juliaca: "Perú",
    "La Ceiba": "Centroamérica",
    "La Habana": "Caribe",
    Liberia: "Centroamérica",
    Lima: "Perú",
    Managua: "Centroamérica",
    Medellin: "Colombia",
    Piura: "Perú",
    "Puerto Maldonado": "Perú",
    Quito: "Ecuador",
    Roatan: "Centroamérica",
    "San Jose de Costa Rica": "Centroamérica",
    "San Pedro de Sula": "Centroamérica",
    "San Salvador": "Centroamérica",
    "Santo Domingo": "Caribe",
    Tegucigalpa: "Centroamérica",
    Trujillo: "Perú",
    Armenia: "Colombia",
    Barcelona: "Europa",
    Barrancabermeja: "Colombia",
    Barranquilla: "Colombia",
    Bucaramanga: "Colombia",
    Cali: "Colombia",
    Cartagena: "Colombia",
    Cucuta: "Colombia",
    Florencia: "Colombia",
    Ibague: "Colombia",
    Leticia: "Colombia",
    Londres: "Europa",
    Madrid: "Europa",
    Manizales: "Colombia",
    Monteria: "Colombia",
    Neiva: "Colombia",
    Pasto: "Colombia",
    Pereira: "Colombia",
    Popayan: "Colombia",
    "Punta Cana": "Caribe",
    Riohacha: "Colombia",
    "San Andres": "Caribe",
    "San Juan": "Caribe",
    "Santa Marta": "Colombia",
    Tumaco: "Colombia",
    Valledupar: "Colombia",
    Villavicencio: "Colombia",
    Yopal: "Colombia"
  };

  /*
   * ============================================================
   * Orden aproximado de regiones para medir avance geografico
   * ============================================================
   */
  const REGION_STAGE = {
    "Perú": 0,
    "Ecuador": 1,
    "Colombia": 2,
    "Venezuela": 2,
    "Centroamérica": 3,
    "México": 4,
    "Caribe": 4,
    "Europa": 5
  };

  const HUBS = ["Lima", "San Salvador", "Bogota"];

  const AIRLINE_COLORS = {
    TACA: "#f28c28",
    Avianca: "#6f4fd1",
    Personalizada: "#0ea5a4"
  };

  function parseCityNodes() {
    return CITY_NODE_ROWS.split("\n").map((row) => {
      const [id, name, x, y] = row.split("|");
      return {
        id: Number(id),
        name: name.trim(),
        x: Number(x),
        y: Number(y)
      };
    });
  }

  function parseRoutes() {
    return ROUTE_ROWS.split("\n").map((row) => {
      const [airline, from, to] = row.split("|");
      return {
        airline: airline.trim(),
        from: from.trim(),
        to: to.trim(),
        added: false
      };
    });
  }

  window.PlaNetData = {
    CITY_NODES: parseCityNodes(),
    BASE_ROUTES: parseRoutes(),
    REGION_BY_CITY,
    REGION_STAGE,
    HUBS,
    AIRLINE_COLORS
  };
})();
