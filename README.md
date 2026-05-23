<div align="center">
  
<img src="PlaNetProject/upc_icon.png" alt="UPC" width="80" height="100" />

# PlaNet

### Análisis de Redes Aéreas mediante Grafos Dirigidos

[![GitHub Pages](https://img.shields.io/badge/demo-online-brightgreen)](https://yeremyacuna.github.io/PlaNet/)
[![C++](https://img.shields.io/badge/C++-00599C?logo=cplusplus&logoColor=white)](https://github.com/yeremyacuna/PlaNet)
[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

**Matemáticas Discretas** • Universidad Peruana de Ciencias Aplicadas (UPC) • Ciclo 3

[Demo Web](https://yeremyacuna.github.io/PlaNet/) • [Releases](https://github.com/yeremyacuna/PlaNet/releases) • [Documentación](#descripción)

</div>

---

## Descripción

**PlaNet** es una aplicación que analiza redes de rutas aéreas utilizando teoría de grafos, relaciones binarias y matrices de adyacencia booleanas. El sistema encuentra rutas óptimas entre ciudades considerando vuelos directos y conexiones con escalas.

### Funcionalidades principales

- Búsqueda de rutas óptimas entre ciudades de Latinoamérica y Europa
- Visualización de grafos con dígrafo interactivo
- Matrices de conectividad (A, A², A³) para analizar:
  - Vuelos directos (A)
  - Rutas con 1 escala (A²)
  - Rutas con 2 escalas (A³)
- Clasificación de rutas: Recomendada / Aceptable / No recomendada
- Agregar rutas dinámicamente y actualizar matriz en tiempo real

---

## Tecnologías

<div align="center">

| Versión Desktop | Versión Web |
|:---------------:|:-----------:|
| ![C++](https://img.shields.io/badge/C++-00599C?style=for-the-badge&logo=cplusplus&logoColor=purple) | ![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white) |
| ![Windows Forms](https://img.shields.io/badge/Windows_Forms-0078D4?style=for-the-badge&logo=windows&logoColor=white) | ![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white) |
| ![Visual Studio](https://img.shields.io/badge/Visual_Studio-5C2D91?style=for-the-badge&logo=visualstudio&logoColor=white) | ![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black) |

</div>

---

## Equipo de Desarrollo

<table align="center">
  <tr>
    <td align="center">
      <b>Yeremy</b><br>
      <sub><a href="https://github.com/yeremyacuna" target="@yeremyacuna">@yeremyacuna</a></sub>
    </td>
    <td align="center">
      <b>Salvador</b><br>
      <sub><a href="https://github.com/Salvarcc" target="@Salvarcc">@Salvarcc</a></sub>
    </td>
    <td align="center">
      <b>Melissa</b><br>
      <sub><a href="https://github.com/Melsy23" target="@Melsy23">@Melsy23</a></sub>
    </td>
  </tr>
  <tr>
    <td align="center">
      <b>Jack</b><br>
      <sub><a href="https://github.com/" target="@Jack__">@Jack__</a></sub>
     </td>
    <td align="center">
      <!-- Quinta celda vacía -->
    </td>
    <td align="center">
      <b>Samuel</b><br>
      <sub><a href="https://github.com/SamuelR2107" target="@SamuelR2107">@SamuelR2107</a></sub>
    </td>
  </tr>
</table>

---

## Estructura del Proyecto
PlaNet/
<br>
├── PlaNetProject/             # Aplicación C++ (Windows Forms)
<br>
│   ├── PlaNetForm.h           # Interfaz principal
<br>
│   ├── Grafo.h                # Implementación del grafo dirigido
<br>
│   ├── Matriz.h               # Operaciones con matrices booleanas
<br>
│   ├── Ciudad.h               # Estructura de ciudades
<br>
│   ├── CargadorRutas.h        #  Carga de datos de rutas
<br>
│   └── MenuPrincipal.h        # Menú de inicio
<br>
│
<br>
├── PlaNet_Web/                # Aplicación Web
<br>
│   ├── index.html             # Estructura HTML
<br>
│   ├── styles.css             # Estilos
<br>
│   ├── app.js                 # Lógica principal
<br>
│   ├── graph.js               # Operaciones de grafos
<br>
│   ├── routes.js              # Algoritmos de búsqueda
<br>
│   ├── ui.js                  # Manejo de UI
<br>
│   └── data.js                # Datos de ciudades/rutas
<br>
│
<br>
└── .github/workflows/         # CI/CD con GitHub Actions
<br>
├── deploy.yml             # Deploy automático a GitHub Pages
<br>
├── build-cpp.yml          # Compilación C++
<br>
└── release-exe.yml        # Generación de releases

---

## Instalación

### Versión Web
No requiere instalación. Accede directamente desde tu navegador:
https://yeremyacuna.github.io/PlaNet/

### Versión C++ (Windows)
1. Descarga el último release: [Releases](https://github.com/yeremyacuna/PlaNet/releases)
2. Extrae el archivo ZIP
3. Ejecuta `PlaNet.exe`

### Compilar desde el código fuente
```bash
# Clonar repositorio
git clone https://github.com/yeremyacuna/PlaNet.git
cd PlaNet

# Abrir solución en Visual Studio
start PlaNetProject.slnx

# Compilar en modo Release (x64)
```

---

## Contribuciones

Este es un proyecto académico. Si encuentras algún bug o tienes sugerencias:

1. Abre un [Issue](https://github.com/yeremyacuna/PlaNet/issues)
2. Describe el problema o mejora
3. (Opcional) Envía un Pull Request

---


<div align="center">

**Desarrollado por el equipo PlaNet**

</div>
