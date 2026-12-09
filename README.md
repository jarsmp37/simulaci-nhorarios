# Simulador de Horarios Universitarios

Aplicación web estática (100% en el navegador, lista para **GitHub Pages**) para armar horarios escolares de cualquier carrera universitaria.

## Características
- **Carga de 2 archivos**: Mapa Gráfico de la carrera (PDF o imagen) y Programación Académica / Horarios (PDF).
- **Sin servidor ni API obligatoria**: Lee los horarios directamente con `PDF.js` y analiza mapas gráficos escaneados usando `Tesseract.js` (OCR en el navegador) + emparejamiento inteligente. Opcionalmente puedes ingresar una API Key de Google Gemini Vision si tu mapa es muy complejo.
- **Selector de semestre y recursamiento**: Elige el semestre que vas a cursar y agrega fácilmente materias reprobadas de semestres anteriores.
- **Horario visual Lunes a Sábado**: Detecta choques de horario en tiempo real, asigna colores distintos a cada materia, muestra el resumen con nombre de materia y profesor, y permite descargar el horario como **imagen PNG**.

## Cómo subir a GitHub Pages
1. Crea un repositorio en GitHub y sube todos los archivos de esta carpeta (`index.html`, `styles.css`, `js/`).
2. Ve a **Settings → Pages** en tu repositorio.
3. En **Source**, selecciona la rama `main` y la carpeta `/ (root)`.
4. Guarda y en unos segundos tendrás tu enlace público listo.
