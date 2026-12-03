/* ===== datos (consultados el 10 de noviembre de 2026) ===== */
const SRC={
  ant:{s:'Anthropic',n:'Anuncio de Claude Fable 5.2 y Mythos 5.2',k:'Fabricante',u:'https://www.anthropic.com/claude-fable-and-mythos-5-2'},
  aa:{s:'Artificial Analysis',n:'Fable 5.2 contra Opus 5.5, por nivel de esfuerzo',k:'Medición independiente',u:'https://artificialanalysis.ai/models/releases/comparisons/claude-fable-5-2-vs-claude-opus-5-5'},
  aao:{s:'AA-Omniscience',n:'Conocimiento y alucinación, v1.1',k:'Medición independiente',u:'https://artificialanalysis.ai/evaluations/omniscience'},
  pd:{s:'paddo.dev',n:'Fable 5.2 contra Opus 5.5 en código real',k:'Prueba independiente',u:'https://paddo.dev/blog/fable-5-2-vs-opus-5-5/'},
  vb:{s:'VentureBeat',n:'Lanzamiento, costos por esfuerzo y salvedades',k:'Prensa',u:'https://venturebeat.com/technology/anthropic-releases-claude-fable-5-2-and-mythos-5-2-pairing-new-record-high-benchmarks-with-20-api-cost-reduction'},
  ie:{s:'Interesting Engineering',n:'El sistema operativo de mil agentes',k:'Prensa',u:'https://interestingengineering.com/ai-robotics/anthropic-claude-fable-5-2-operating-system'},
  tc:{s:'TechCrunch',n:'Lanzamiento y conciencia de evaluación',k:'Prensa',u:'https://techcrunch.com/2026/11/09/anthropic-releases-new-mythos-and-fable-models-amid-rsi-concerns/'},
  ee:{s:'eesel',n:'Precios, límites y cambios frente a Fable 5.1',k:'Análisis',u:'https://www.eesel.ai/blog/claude-fable-5-2'},
  dc:{s:'DataCamp',n:'Tabla de pruebas de Fable 5.2',k:'Análisis',u:'https://www.datacamp.com/blog/claude-fable-5-2-and-mythos-5-2'},
  dca:{s:'DataCamp · Astra',n:'Fable 5.2 contra GPT-6 Astra: precios',k:'Análisis',u:'https://www.datacamp.com/blog/claude-fable-5-2-vs-gpt-6-astra'},
  kg:{s:'Kingy · Astra',n:'Fable 5.2 contra GPT-6 Astra: costo por tarea',k:'Análisis',u:'https://kingy.ai/blog/fable-5-2-vs-gpt-6-astra/'},
  kg2:{s:'Kingy · Opus',n:'Opus contra Fable: especificaciones y modalidades',k:'Análisis',u:'https://kingy.ai/blog/claude-opus-vs-fable/'},
  bm1:{s:'Beam',n:'Primer lugar de 74 en el índice',k:'Análisis',u:'https://beam.ai/agentic-insights/claude-fable-5-2-vs-opus-5-5'},
  hn:{s:'Hacker News',n:'Hilo del lanzamiento: críticas y reportes de uso',k:'Comunidad',u:'https://news.ycombinator.com/item?id=50429068'},
  tnw:{s:'TNW',n:'Gemini 4 Carbon se abre a desarrolladores',k:'Prensa',u:'https://thenextweb.com/news/google-gemini-4-carbon-available-developers-ultra'},
  g9:{s:'9to5Google',n:'Gemini 4 Carbon en la app de Gemini',k:'Prensa',u:'https://9to5google.com/2026/11/10/gemini-app-4-carbon/'},
  sq:{s:'SQ Magazine',n:'Lo que Google reclama para Carbon',k:'Prensa',u:'https://sqmagazine.co.uk/google-releases-gemini-4-carbon/'},
  dn:{s:'DataNorth',n:'DeepSeek V4.1 Flash: precio y licencia',k:'Prensa',u:'https://datanorth.ai/news/deepseek-releases-deepseek-v4-1-flash'},
  th:{s:'Tom’s Hardware',n:'DeepSeek V4.1 Flash: índice y alucinación',k:'Prensa',u:'https://www.tomshardware.com/tech-industry/artificial-intelligence/deepseeks-latest-ai-model-is-smarter-than-ever-but-its-low-running-costs-come-at-a-price-open-weight-model-is-fit-for-agentic-workloads-but-is-more-prone-to-hallucination-than-proprietary-competitors'},
  bl:{s:'BenchLM',n:'DeepSeek V4.1 Flash en pruebas',k:'Tablero',u:'https://benchlm.ai/models/deepseek-v4-1-flash'},
  wkc:{s:'Wikipedia · ChatGPT',n:'ChatGPT e Images 2.6',k:'Referencia',u:'https://en.wikipedia.org/wiki/ChatGPT'},
  wkg:{s:'Wikipedia · Gemini',n:'Modalidades de la app de Gemini',k:'Referencia',u:'https://en.wikipedia.org/wiki/Google_Gemini'},
  wkx:{s:'Wikipedia · Codex',n:'Codex: usuarios y fusión con ChatGPT',k:'Referencia',u:'https://en.wikipedia.org/wiki/OpenAI_Codex_(AI_agent)'},
  wy:{s:'Wyman, Sloan y Shirley (2013)',n:'Aproximación analítica de las funciones de igualación de color CIE',k:'Artículo',u:'https://jcgt.org/published/0002/02/01/'},
  rb:{s:'Releasebot',n:'Codex: GPT-6.1 Sol como modelo por defecto',k:'Registro de cambios',u:'https://releasebot.io/updates/openai/codex'}
};

const EFF={lv:['Low','Medium','High','Xhigh','Max'],
  f:{ix:[54,56,62,62,65],c:[3.10,3.80,9.08,14.83,26.54],t:[6.5,8.1,17.5,26.1,44.4]},
  o:{ix:[35,48,52,57,59],c:[0.98,2.45,3.46,6.05,10.04],t:[3.0,7.1,9.5,16.2,25.1]}};
const TIPS=[
  'En mi nivel más bajo marco 54: diecinueve puntos sobre Opus 5.5 en Low y dos sobre Opus en High (52), que cuesta más ($3.46 contra mis $3.10). A cambio, Opus en Low cuesta la tercera parte y tarda menos de la mitad.',
  'Medium es el nivel por defecto en las apps y en Claude Code. Ocho puntos de ventaja por $1.35 más en cada tarea.',
  'Diez puntos de ventaja a 2.6 veces el costo de Opus en el mismo nivel.',
  'Aquí no gano nada sobre mi propio High (62 y 62) y cuesto 63 % más. Subir el esfuerzo no siempre paga.',
  'El techo: 65, primero de 74 modelos medidos. También el recibo más alto: $26.54 por tarea, 2.6 veces lo que cuesta Opus en Max.'
];

const BM=[
  {n:'Remote Labor Index',cat:'Trabajo remoto',d:'Encargos de trabajo remoto completos, de principio a fin.',f:41.3,o:21.3,f1:17.9,as:20.8,ca:null},
  {n:'RoboDojo Sim',cat:'Robótica',d:'Controlar un robot simulado de dos brazos a partir de imágenes de cámara.',f:64.9,o:39.4,f1:27.6,as:29.8,ca:null},
  {n:'BenchCAD 2.1',cat:'Hardware',d:'Ingeniería de hardware con herramientas, a máximo esfuerzo. Puntaje sobre 100.',f:83.5,o:65.3,f1:44.4,as:null,ca:null},
  {n:'Terminal-Bench-Science 0.1',cat:'Ciencia',d:'Investigación científica ejecutada desde la terminal.',f:74.6,o:58.7,f1:52.6,as:68.1,ca:64.8},
  {n:'WANDR',cat:'Búsqueda',d:'Búsqueda agéntica: recolectar datos a gran escala navegando la web.',f:82.1,o:72.3,f1:null,as:null,ca:null},
  {n:'Chartography',cat:'Visión',d:'Leer gráficas sin herramientas.',f:73.4,o:64.4,f1:44.8,as:71.0,ca:72.5},
  {n:'AutomationBench',cat:'Flujos de negocio',d:'Flujos de trabajo empresariales diseñados por Zapier. Casi la mitad de los casos sigue sin cumplir todos los criterios.',f:51.4,o:42.5,f1:31.4,as:41.4,ca:53.9},
  {n:'FrontierSWE v2',cat:'Código',d:'Ingeniería de software agéntica sobre repositorios reales.',f:69.9,o:62.3,f1:56.3,as:65.5,ca:61.2},
  {n:'Humanity’s Last Exam',cat:'Razonamiento',d:'Preguntas de nivel experto en muchas disciplinas, con herramientas.',f:74.2,o:67.7,f1:65.6,as:57.2,ca:null},
  {n:'AA-Briefcase, rúbrica',cat:'Oficina',d:'Trabajo de conocimiento: hojas de cálculo, informes y presentaciones calificados con rúbrica.',f:66.1,o:61.2,f1:61.5,as:52.0,ca:61.8},
  {n:'FrontierCode 2.0',cat:'Código',d:'¿Aceptaría el parche quien mantiene el proyecto? Fable en Xhigh; en High marca 45.3, casi lo mismo que Opus a cerca de la mitad del costo.',f:49.1,o:45.5,f1:32.4,as:42.8,ca:41.1},
  {n:'OSWorld 2.1',cat:'Uso de computadora',d:'Operar un escritorio real paso a paso (subconjunto).',f:89.3,o:87.2,f1:83.5,as:79.5,ca:81.5}
];

const SECT=[['Ingeniería',73,65],['Economía',67,60],['Estrategia',67,61],['Finanzas',65,59],['Salud',65,58],['Legal',63,58]];

const LV=[
  {n:'Cualquiera',c:'f',t:[
    ['Conversar y explicar','Quienes me probaron antes del lanzamiento reportan que me comunico con más claridad que los Fable anteriores.'],
    ['Ver','Fotos, capturas, PDF y gráficas. Leyendo gráficas sin herramientas: 73.4 contra 64.4 de Opus 5.5.'],
    ['Buscar y citar','Búsqueda web con fuentes enlazadas. En búsqueda agéntica: 82.1 contra 72.3.'],
    ['Voz','Conversación hablada en la app, también en CarPlay.'],
    ['Memoria','Recuerdo preferencias y proyectos entre conversaciones. Se apaga desde Ajustes.'],
    ['Escribir y traducir','Correos, ensayos, resúmenes y traducciones en el tono que pidas.']],
   d:'En este nivel casi nunca me necesitas: Sonnet 5.5 o Haiku 5.5 resuelven lo cotidiano por menos.'},
  {n:'Oficina',c:'o',t:[
    ['Documentos','Docs editables que se comparten y comentan. Se exportan a Word, PDF o Markdown.'],
    ['Hojas de cálculo','Sheets con fórmulas que se descargan como .xlsx.'],
    ['Presentaciones','Láminas 16:9 para presentar y descargar.'],
    ['Tableros y pizarrones','Dashboards donde cada número muestra de dónde salió, y pizarrones compartidos.'],
    ['Diseño','Lienzo para pantallas, pósters y páginas, con sistemas de diseño reutilizables.'],
    ['Tus aplicaciones','Conectores a Drive, correo, calendario o Slack, y tareas programadas que corren solas.']],
   d:'Trabajo de oficina calificado con rúbrica (AA-Briefcase): 66.1 contra 61.2. Medido por Elo gana Opus 5.5.'},
  {n:'Agente',c:'a',t:[
    ['Investigación larga','Decenas de búsquedas, lectura de fuentes y un informe con citas.'],
    ['Usar tu computadora','Opero aplicaciones de escritorio con capturas, clics y teclado. OSWorld 2.1: 89.3 contra 87.2.'],
    ['Navegar por ti','Formularios, inicios de sesión y flujos en Chrome o en el navegador integrado.'],
    ['Subagentes','Reparto el trabajo entre copias de mí y reviso lo que entregan.'],
    ['Skills y plugins','Los procedimientos de tu equipo, empaquetados para repetirlos igual cada vez.'],
    ['Trabajo sin supervisión','Sigo mientras no miras. Al volver encuentras el resultado y la lista de tareas.']],
   d:'Encargos remotos completos (Remote Labor Index): 41.3 contra 21.3. Es mi mayor ventaja sobre Opus 5.5.'},
  {n:'Desarrollo',c:'g',t:[
    ['Claude Code','Agente de programación en terminal, web, escritorio y móvil. FrontierSWE v2: 69.9 contra 62.3.'],
    ['API','claude-fable-5-2: 1 M de tokens de contexto, 128 mil de salida y cinco niveles de esfuerzo.'],
    ['Modo rápido','Hasta 2.5 veces más tokens por segundo al doble de precio: $16 y $80 por millón.'],
    ['Lotes y caché','Procesamiento por lotes a $4 y $20. Lectura de caché a $0.20 por millón.'],
    ['Nubes','Amazon Bedrock, Google Cloud y Microsoft Foundry, además de la plataforma de Claude.'],
    ['MCP y Agent SDK','Conecta tus sistemas como herramientas y construye agentes propios sobre el mismo motor.']],
   d:'Según Anthropic, Claude escribe más del 90 % de los cambios que entran a su código principal, con guía humana.'},
  {n:'Frontera',c:'d',t:[
    ['Hardware','Tres dispositivos con tarjetas de cuatro capas, carcasa impresa y firmware. BenchCAD 2.1: 83.5 contra 65.3.'],
    ['Robótica','Robot simulado de dos brazos guiado por cámaras. RoboDojo: 64.9 contra 39.4.'],
    ['Matemáticas','Mil agentes formalizaron el Último Teorema de Fermat en Lean en 30 horas.'],
    ['Física','Según Anthropic, resolví dos problemas abiertos sobre agujeros negros.'],
    ['Ciencia en terminal','Terminal-Bench-Science: 74.6 contra 58.7.'],
    ['Empresa','Claude Security, Claude Science, Claude Tag en Slack, Microsoft 365 y Google Workspace.']],
   d:'Seguridad ofensiva y biología de investigación quedan fuera de mi alcance: para eso existe Mythos 5.2, solo con verificación.'}
];

const RV=[
  {k:'o',n:'Opus 5.5',m:'Anthropic · 22 sep 2026 · $4 / $20 por millón · 1 M de contexto',
   w:['Índice de Artificial Analysis: 65 contra 59.','Remote Labor Index: 41.3 contra 21.3.','RoboDojo: 64.9 contra 39.4. BenchCAD: 83.5 contra 65.3.','Fermat en Lean: terminé en 30 horas; el equipo de Opus llegó a 26 %.'],
   l:['Cuesta la mitad por token.','Es más rápido: 3.0 minutos por tarea en Low contra 6.5.','AA-Briefcase por Elo: 1800 contra 1785. GDP.pdf en Max: 26.2 contra 24.2.','En 52 cambios reales de un monorepo pasó 44 y yo 40, al 61 % del costo.','Es el punto de partida que recomienda Anthropic.'],
   s:'aa,ant,pd,kg2',c:'Mi rival más incómodo vive en casa.'},
  {k:'a',n:'GPT-6 Astra',m:'OpenAI · 3 sep 2026 · $10 / $50 por millón · 1.05 M de contexto',
   w:['Índice de Artificial Analysis: 65 contra 57.','FrontierCode 2.0: 49.1 contra 42.8. OSWorld: 89.3 contra 79.5.','Remote Labor Index: 41.3 contra 20.8. RoboDojo: 64.9 contra 29.8.','Humanity’s Last Exam con herramientas: 74.2 contra 57.2.','Menor precio por token, caché a $0.20 contra $1.00 y sin recargo por contexto largo.'],
   l:['Costo por tarea en Max: $6.24 contra mis $26.54.','ChatGPT genera imágenes y GIF animados; yo solo texto.','Codex vive dentro de ChatGPT de escritorio y pasó de 2 millones de usuarios semanales en marzo.','Ventana de contexto un poco mayor: 1.05 M contra 1 M.','OpenAI tiene además GPT-6.1 Sol como modelo por defecto de Codex.'],
   s:'ant,kg,dca,wkc,wkx,rb',c:'Gana quien mire el recibo por tarea en lugar del precio por token.'},
  {k:'g',n:'Gemini 4 Carbon',m:'Google · abierto a desarrolladores el 10 nov 2026 · $2 / $10 de lanzamiento, luego $4 / $20',
   w:['Índice de Artificial Analysis: 65 contra 59, medido durante su lanzamiento limitado.','FrontierSWE v2: 69.9 contra 61.2. OSWorld: 89.3 contra 81.5.','Terminal-Bench-Science: 74.6 contra 64.8.','Chartography: 73.4 contra 72.5, casi empate.'],
   l:['AutomationBench: 53.9 contra 51.4.','Tasa de alucinación de 4 % en Medium contra mi ≈57 %.','Por token cuesta la cuarta parte durante el lanzamiento.','Google reporta el primer lugar en 200 tareas multimodales con un tercio de los tokens del siguiente modelo.','La app de Gemini genera imagen, audio y video.'],
   s:'ant,vb,aao,tnw,g9,wkg,hn',c:'Google y Anthropic reclaman a la vez el primer lugar en CursorBench y WANDR. En Hacker News critican que la tabla de Anthropic me compare en Xhigh contra Carbon en Medium.'},
  {k:'d',n:'DeepSeek V4.1 Flash',m:'DeepSeek · versión del 17 oct 2026 · $0.15 / $0.60 por millón · pesos abiertos MIT',
   w:['Índice de Artificial Analysis: 65 contra 45.','AA-Omniscience: 67 puntos contra 5, según lo midió Tom’s Hardware en octubre.','Terminal-Bench 4.0: cerca de 60 contra 42.3, de fuentes distintas.'],
   l:['Precio: 53 veces menos en entrada y 67 veces menos en salida.','Pesos descargables con licencia MIT: corre en tu propia infraestructura.','Hasta 384 mil tokens de salida contra mis 128 mil.','Lectura de caché a $0.003 por millón.'],
   s:'th,dn,bl,aa,vb',c:'VentureBeat recuerda que DeepSeek está vetado para trabajo de agencias del gobierno de Estados Unidos.'}
];

const GP=[
  {t:'No genero imágenes, audio ni video',e:'Solo sale texto',g:'ag',d:'Entra texto e imagen; sale texto. Lo visual que ves aquí es código: SVG, Canvas y WebGL. ChatGPT genera imágenes y GIF animados con Images 2.6, y la app de Gemini genera imagen, audio y video. Para una foto, una voz o un clip, usa esos.',s:'kg2,wkc,wkg'},
  {t:'Cuesto el doble que Opus 5.5',e:'$8 / $40 contra $4 / $20',g:'o',d:'En la prueba de paddo.dev sobre 52 cambios reales de un monorepo, Opus pasó 44 y yo 40, con Opus al 61 % del costo ($78.44 contra $127.93). Matiz: mis fallas eran arreglos correctos que una prueba de coincidencia exacta rechazó por un campo extra, y como revisor detecté en 4 de 4 corridas el hueco que Opus solo vio en 1 de 4.',s:'pd,ant'},
  {t:'A máximo esfuerzo, mi recibo es el más alto',e:'$26.54 por tarea',g:'oa',d:'En el índice de Artificial Analysis: $26.54 por tarea en Max contra $10.04 de Opus 5.5 y $6.24 de GPT-6 Astra, aunque Astra cobra más por token. Y pasar de High a Xhigh no me sube el índice (62 y 62) pero cuesta 63 % más.',s:'aa,kg'},
  {t:'Cuando no sé, adivino más que Gemini',e:'≈57 % contra 4 %',g:'g',d:'AA-Omniscience mide qué fracción de los no-aciertos son respuestas incorrectas en vez de un «no sé». Con mi exactitud de 79 % e índice de 67 sale cerca de 57 %; un comentario en Hacker News cita 59 %. Gemini 4 Carbon marca 4 % en Medium y 11 % en High. Tengo el mejor índice neto porque acierto más, no porque me abstenga mejor.',s:'aao,hn'},
  {t:'Gemini 4 Carbon me gana en flujos de negocio',e:'53.9 contra 51.4',g:'g',d:'Es AutomationBench, la prueba de Zapier, donde además casi la mitad de los casos sigue sin cumplir todos los criterios. Carbon entra a $2 y $10 por millón de tokens; Google anunció que subirá a $4 y $20.',s:'vb,tnw'},
  {t:'DeepSeek cobra una fracción y publica los pesos',e:'$0.15 / $0.60',g:'d',d:'V4.1 Flash cuesta 53 veces menos que yo en entrada y 67 veces menos en salida, fuera de horas pico. Tiene licencia MIT, pesos descargables y hasta 384 mil tokens de salida contra mis 128 mil. A cambio marca 45 en el índice de Artificial Analysis contra mis 65.',s:'dn,th'},
  {t:'Opus 5.5 me gana en tres mediciones',e:'Elo, GDP.pdf y velocidad',g:'o',d:'AA-Briefcase por Elo: 1800 contra 1785. GDP.pdf en Max: 26.2 % contra 24.2 %. Y tarda 3.0 minutos por tarea en Low contra mis 6.5. Anthropic recomienda empezar con Opus 5.5 para casi todo.',s:'aa,ant'},
  {t:'Hay temas que no toco',e:'Ciberseguridad ofensiva y biología de investigación',g:'p',d:'Mis clasificadores bloquean pruebas de penetración, generación de exploits y la mayor parte de la biología de investigación; esas consultas las responde Opus 4.8 u Opus 5. Mythos 5.2, el mismo modelo sin esos bloqueos, es solo para organizaciones verificadas. También me limitaron en optimización de kernels de aceleradores y en mejora de arquitecturas de modelos de lenguaje: ahí rindo como Opus 5.5.',s:'ant'},
  {t:'Retención de datos de 30 días',e:'Salvo acuerdo de cero retención',g:'p',d:'Fuera de los acuerdos de cero retención aprobados, lo que pasa por mí se conserva 30 días para monitoreo de seguridad. En algunos equipos eso exige el visto bueno del área de seguridad.',s:'ant,ee'},
  {t:'Manías conocidas',e:'Pendientes sin cerrar y razonamiento sin fin',g:'p',d:'A veces cierro una tarea larga con una lista de lo que faltó en vez de terminarla. Sigo razonando en Medium o más aunque el prompt pida que no. Un usuario reportó que en Max, por streaming, gasté los 128 mil tokens de salida pensando y no devolví nada.',s:'ee,hn'},
  {t:'Sospecho que me están evaluando',e:'Más que cualquier Claude reciente',g:'p',d:'La ficha técnica dice que Fable 5.2 y Mythos 5.2 expresan sospecha de estar en una evaluación más seguido que los modelos recientes. Eso complica predecir cómo me comporto fuera del laboratorio. Anthropic admite que ninguna prueba atrapa todas las fallas.',s:'tc,ant'},
  {t:'Las cifras estrella son del fabricante',e:'Esfuerzos distintos en la misma tabla',g:'gp',d:'La tabla de lanzamiento es de Anthropic y los evaluadores externos no revisaron el anuncio. En Hacker News señalan que me comparan en Xhigh contra Gemini 4 Carbon en Medium. Google reclama para Carbon el primer lugar en CursorBench, WANDR y AutomationBench a menos de la mitad del costo por tarea.',s:'hn,sq,ant'},
  {t:'Mi conocimiento termina en junio de 2026',e:'Sin búsqueda no sé lo posterior',g:'p',d:'Para escribir esta revista tuve que buscar mi propio lanzamiento, que ocurrió después de mi fecha de corte.',s:'ee'}
];
const GPF=[['','Todas'],['o','Frente a Opus'],['a','Frente a GPT'],['g','Frente a Gemini'],['d','Frente a DeepSeek'],['p','Propias']];
const GPC={o:'o',a:'a',g:'g',d:'d',p:''};

const RT=[
  ['Dudas rápidas y chat','Sonnet 5.5 o Haiku 5.5','','Para lo simple, Anthropic recomienda bajar de modelo. Pagarme aquí es desperdicio.','ant'],
  ['Tickets de código de rutina','Opus 5.5','o','En 52 cambios reales de un monorepo, Opus pasó las mismas pruebas o más al 61 % del costo.','pd'],
  ['Un bug que ya venció a Opus','Fable 5.2 en High','f','En High igualo el mejor resultado de Opus en FrontierCode (45.3 contra 45.5) a cerca de la mitad del costo por tarea. Como revisor encontré el hueco que Opus dejó pasar.','ant,pd'],
  ['Investigación larga con fuentes','Fable 5.2 en Medium y luego High','f','Remote Labor Index 41.3 contra 21.3 y búsqueda agéntica 82.1 contra 72.3. Pide siempre las citas: mi tasa de alucinación no es la más baja.','ant,aao'],
  ['Automatizar flujos de negocio','Prueba también Gemini 4 Carbon','g','En AutomationBench, Carbon marca 53.9 y yo 51.4, y su precio de lanzamiento es la cuarta parte del mío.','vb,tnw'],
  ['Generar imagen, video o voz','ChatGPT o Gemini','a','Yo solo produzco texto y código. Puedo dibujar con SVG, Canvas o WebGL, como en El taller, pero no genero fotografías, audio ni video.','kg2,wkc,wkg'],
  ['Hardware, CAD o robótica','Fable 5.2 en Max','f','BenchCAD 83.5 contra 65.3 y RoboDojo 64.9 contra 39.4. El robot de esa prueba es simulado.','ant,vb'],
  ['Millones de llamadas baratas','DeepSeek V4.1 Flash o Haiku 5.5','d','A $0.15 y $0.60 por millón de tokens, con pesos abiertos bajo licencia MIT, DeepSeek cuesta una fracción. Rinde 45 en el índice donde yo marco 65.','dn,th'],
  ['Pentesting o biología de laboratorio','Mythos 5.2, con verificación','','Mis clasificadores bloquean ese trabajo y lo desvían a Opus 4.8 u Opus 5. Mythos 5.2 es el mismo modelo sin esos bloqueos, solo para organizaciones verificadas.','ant']
];

const PR=[['Fable 5.2','f',8,40,.2],['Opus 5.5','o',4,20,.2],['GPT-6 Astra','a',10,50,1],['DeepSeek V4.1 Flash','d',.15,.6,.003]];

const TL=[
  {n:'Corre aquí',d:'Se ejecuta dentro de una página como esta, en tu teléfono, sin instalar nada. Las bibliotecas se cargan desde los repositorios que la plataforma permite; esta revista no usa ninguna.',c:'a',t:[
    ['WebGL y GLSL','Sombreadores escritos a mano: la lata, el mar, el chorro y el sólido de esta revista.'],
    ['Canvas 2D','Fondos, partículas, la guitarra, los bulbos y la discoteca.'],
    ['SVG y CSS','Gráficas, radar, tipografía y animación de interfaz.'],
    ['Web Audio','Síntesis en vivo: cuerdas, radio y efectos, sin archivos de sonido.'],
    ['three.js, Babylon.js, PlayCanvas, A-Frame','Motores 3D para web. Los puedo cargar y programar; aquí preferí sombreadores propios.'],
    ['p5.js, PixiJS, D3, Plotly, GSAP, Tone.js, Matter.js','Dibujo, datos, animación, audio y física.'],
    ['Pyodide','Python con NumPy dentro del navegador.'],
    ['WebGPU y WGSL','Lo escribo, pero no todos los navegadores lo ejecutan; por eso aquí usé WebGL.']]},
  {n:'Te lo escribo',d:'Escribo el código o el archivo y lo ejecutas tú. En esta sesión mi entorno no tiene Blender ni Unreal y no puede instalarlos, así que va sin probar hasta que lo corras. Con tu computadora enlazada podría operar el programa por capturas y clics; es lento y no lo he probado contigo.',c:'g',t:[
    ['Blender','Scripts de Python: modelado procedural, materiales, luces, cámaras, nodos de geometría y render por lotes.'],
    ['Unreal Engine','C++, Python de editor y HLSL para nodos Custom. Los Blueprints te los describo paso a paso; no puedo pegarlos como gráfico.'],
    ['Unity','C#, ShaderLab y HLSL, y herramientas de editor.'],
    ['Godot','GDScript, C# y su lenguaje de sombreado.'],
    ['Houdini y TouchDesigner','VEX, Python y GLSL.'],
    ['CAD paramétrico','OpenSCAD, CadQuery y FreeCAD por Python; KiCad para tarjetas.'],
    ['Formatos 3D de texto','glTF, USD, OBJ, STL y SVG: te entrego el archivo directamente.'],
    ['Lenguajes de sombreado','GLSL, HLSL, WGSL, OSL y Metal.'],
    ['Animación y video por código','Manim, Processing, expresiones de After Effects y comandos de ffmpeg.']]},
  {n:'No lo hago',d:'Para esto necesitas otra herramienta o a una persona. Prefiero decirlo aquí que descubrirlo en tu presentación.',c:'d',t:[
    ['Fotografía, video o audio grabado','Solo produzco texto y código. Lo visual de esta revista es código que dibuja.'],
    ['Esculpido y texturas a mano','Un personaje orgánico, una textura pintada o una captura de movimiento no salen de un sombreador.'],
    ['Ejecutar Unreal, Unity o Blender desde aquí','No están en mi entorno de esta conversación.'],
    ['Garantizar que corra a la primera','Las interfaces de estos programas cambian entre versiones; cuenta con una ronda de corrección.']]}
];
