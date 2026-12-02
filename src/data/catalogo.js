/**
 * CATÁLOGO DE IDENTIFICADORES COMPARTIDOS ENTRE LOS DATOS Y LA ESCENA 3D
 * ----------------------------------------------------------------------------
 * Los nombres y textos viven en cada archivo de nivel (`niveles/nivelN.js`).
 * Aquí solo se fijan los IDs que la escena 3D necesita para dibujar cosas:
 *
 *  - estacion     → zona del almacén con su cartel y su piso iluminado
 *  - herramienta  → modelo procedural que aparece sobre la mesa al aprobar el nivel
 *  - mesa         → mejora visual de la mesa de trabajo al aprobar el nivel
 *
 * El validador (`validate.js`) exige que cada nivel use exactamente estos IDs,
 * de modo que los datos y la escena nunca se desincronicen.
 */

export const CATALOGO = [
  { nivel: 1, estacion: 'senales', herramienta: 'multimetro', mesa: 'monitor' },
  { nivel: 2, estacion: 'interconexion', herramienta: 'probador-lan', mesa: 'lampara' },
  { nivel: 3, estacion: 'topologias', herramienta: 'crimpadora', mesa: 'organizador' },
  { nivel: 4, estacion: 'medios', herramienta: 'certificador-fibra', mesa: 'bobinas' },
  { nivel: 5, estacion: 'osi', herramienta: 'analizador-osi', mesa: 'segundo-monitor' },
  { nivel: 6, estacion: 'protocolos', herramienta: 'monitor-tcpip', mesa: 'router-mesa' },
  { nivel: 7, estacion: 'consola', herramienta: 'consola-terminal', mesa: 'teclado-led' },
  { nivel: 8, estacion: 'certificacion', herramienta: 'maletin-senior', mesa: 'trofeo' },
];

export const IDS_ESTACION = CATALOGO.map((c) => c.estacion);
export const IDS_HERRAMIENTA = CATALOGO.map((c) => c.herramienta);
export const IDS_MESA = CATALOGO.map((c) => c.mesa);
