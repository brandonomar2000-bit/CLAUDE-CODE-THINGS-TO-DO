# GAMA 5.2 — revista interactiva

Veintiún pliegos que se recorren con el dedo, con zoom, modo revista (pasar página) y un fondo vivo distinto en cada uno. Todo cabe en **un solo archivo HTML de 263 KB**: sin librerías, sin imágenes externas, sin peticiones de red más allá de las tipografías de Google Fonts.

Abre `index.html` en cualquier navegador con WebGL. En móvil se navega deslizando; con el ratón, arrastrando o con las flechas del teclado.

## Qué hay dentro

| Pliego | Contenido |
| --- | --- |
| Portada · Qué es Gama | Penacho de humo por trazado de rayos y portada con arquitectura alienígena, estrellas y galaxias que responden al toque |
| El duelo · El taller | Comparación de modelos con cifras y fuentes; sólido por marcha de rayos, teseracto y atractor |
| Mil agentes | Enjambre coloreado por profundidad, con marcos de aluminio e iluminación ambiental |
| La verdad · Funciones · Los rivales · Donde no gano | Mar por shader, partitura reactiva, radar de capacidades y las carencias frente a GPT, Gemini y DeepSeek |
| ¿Cuál usar? | Enrutador y calculadora de costos |
| La barra · La sala | Lata de refresco que se abre y se sirve al bajar; discoteca con luces robóticas, estrobos y pantallas |
| El color | Espacios de Hilbert, metamerismo y condensados de Scholze: los huecos epistémicos del color |
| Motores | Herramientas y motores que puedo y no puedo usar |
| El ocaso | Cielo analítico por dispersión de Rayleigh y Mie, de la hora dorada a la noche astronómica |
| Carrera neón | Carrera pseudo-3D con muros de luz y ciudad de letreros |
| El cine | Panorama de 360° con audio espacial y seis épocas, del teatro al 7.2 |
| La galería | Mármol en galón con vetas por red de fracturas, título tallado y cuatro estudios vivos del Renacimiento |
| Cíborg | Brazo robótico con cinemática inversa y monitor de cinco canales de 0 a 999 Hz |
| La barra del tirador | Barra, botellas que se rompen en esquirlas, bartender sirviendo y fuegos artificiales |
| Fuentes | Todo lo citado, con enlaces |

## Cómo se construye

```
python3 build.py
```

Pega `src/shell.html`, `src/style.css` y los cinco archivos de JavaScript en `dist/index.html` (aquí copiado a la raíz de esta carpeta). No hay dependencias ni paso de compilación: Python sólo concatena.

```
src/
  shell.html   esqueleto, tipografías, barra y navegación
  style.css    tokens de color por "mundo", retícula, componentes
  data.js      cifras, fuentes y textos tabulares
  app.js       paginador, zoom, modo revista, módulos base
  bg.js        motor de fondos vivos y shaders GLSL
  extra.js     audio compartido, color, Hilbert, condensados, motores
  extra2.js    ocaso, neón, cine, galería, cíborg, barra del tirador
```

## Cómo está hecho

Lienzo 2D para lo dibujado a mano, **WebGL con shaders GLSL escritos a mano** para los fondos que lo piden (humo, sólido, mar, barra, ocaso, mármol, brazo, cíborg) y Web Audio para todo el sonido, sintetizado en vivo. Las texturas —vetas de mármol, etiquetas, partituras— se generan por código al cargar.

## Lo que no es

- No hay imágenes ni vídeo generados: todo es geometría y shaders.
- Las cifras de los rivales son una foto del día en que se escribió; envejecen.
- La tasa de alucinación citada es **derivada**, no medida por nosotros.
- Nunca se ha probado en un teléfono real ni se ha escuchado el audio: se verificó en Chrome sin pantalla, con GPU por software.
- Ocho contextos WebGL conviven en la página; en un móvil modesto el navegador puede cerrar el más antiguo.

## Créditos

Diseño y código: Brandon Omar Ortiz Martin con Claude (Anthropic).
