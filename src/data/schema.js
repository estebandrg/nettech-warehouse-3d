/**
 * ESQUEMA DE LA BASE DE DATOS DE NIVELES — NetTech Warehouse 3D
 * ----------------------------------------------------------------------------
 * Todo el contenido proviene del cuaderno `guia_fundamentos_redes.ipynb`.
 * Cada nivel es un objeto con esta forma (ver validador en `validate.js`):
 *
 * {
 *   id: number (1..8),
 *   slug, titulo, modulo,            // modulo = sección del cuaderno que cubre
 *   fuente: ['1.1', '1.2'...],       // secciones del cuaderno
 *   estacion: { id, nombre, color }, // zona del almacén donde se hace el trabajo
 *   wiki: [ { id, titulo, resumen, puntos[], tabla?{cabeceras[], filas[][]} } ],
 *   mentor: { saludo, demo: { titulo, pasos: [ { titulo, narracion, visual } ] } },
 *   tareas: [ Tarea ],
 *   comms: { inicio[], durante[], final[], consultaTecnica: {...} },
 *   recompensa: { rango, herramienta{id,nombre,descripcion}, creditos, reputacion, mesa{id,nombre} },
 * }
 *
 * Tipos de Tarea (todas llevan id, tipo, titulo, enunciado, wiki[], porQue):
 *  - 'seleccion'  : opciones[{id,texto,error?}], correcta
 *  - 'clasificar' : categorias[{id,nombre}], items[{id,texto,categoria,porQue}]
 *  - 'ordenar'    : elementos[{id,texto}] (ya en orden correcto; la UI los baraja)
 *  - 'rango'      : campos[{id,etiqueta,unidad,correcto,tolerancia}]
 *  - 'conversion' : desde{base,valor}, hacia, respuesta, pasos[]
 *
 * Visuales de la demo del mentor (renderizados en la pantalla holográfica):
 *  - { tipo:'bloques', bloques:[{t,s?}], resaltar:[i] }   cadena de bloques con flechas
 *  - { tipo:'lista',   filas:[{k,v}],   resaltar:[i] }   tabla clave → valor
 *  - { tipo:'bits',    bits:'1011',     resaltar:[i] }   celdas binarias con pesos
 */

export const TIPOS_TAREA = ['seleccion', 'clasificar', 'ordenar', 'rango', 'conversion'];
export const TIPOS_VISUAL = ['bloques', 'lista', 'bits'];
export const CALIDADES = ['excelente', 'vaga', 'incorrecta'];

/** Bonificación de reputación según la calidad de la respuesta técnica al Jefe. */
export const BONO_REPUTACION = { excelente: 25, vaga: 0, incorrecta: 0 };

/** Puntos de reputación por tarea resuelta al primer intento / con errores. */
export const PUNTOS_TAREA = { limpia: 10, conErrores: 4 };

/** Personajes que escriben o llaman en la app Comms. */
export const CONTACTOS = {
  jefe: { id: 'jefe', nombre: 'Marta Quiroga', rol: 'Jefa de Operaciones', color: '#22d3ee' },
  cliente1: { id: 'cliente1', nombre: 'Café Aurora', rol: 'Cliente · Local comercial', color: '#fbbf24' },
  cliente2: { id: 'cliente2', nombre: 'Colegio San Mateo', rol: 'Cliente · Institución', color: '#34d399' },
  cliente3: { id: 'cliente3', nombre: 'Municipalidad de Antigua', rol: 'Cliente · Gobierno local', color: '#a78bfa' },
  cliente4: { id: 'cliente4', nombre: 'Radio Voz del Lago', rol: 'Cliente · Medio de comunicación', color: '#f472b6' },
  cliente5: { id: 'cliente5', nombre: 'Clínica Santa Inés', rol: 'Cliente · Salud', color: '#60a5fa' },
  cliente6: { id: 'cliente6', nombre: 'Distribuidora Ceiba', rol: 'Cliente · Logística', color: '#fb923c' },
  cliente7: { id: 'cliente7', nombre: 'Laboratorio Kaqchikel', rol: 'Cliente · I+D', color: '#2dd4bf' },
  corporativo: { id: 'corporativo', nombre: 'Grupo Meridian', rol: 'Cliente corporativo', color: '#f87171' },
  mentor: { id: 'mentor', nombre: 'Ing. Don Rufino', rol: 'Técnico Senior', color: '#facc15' },
};

/* ----------------------------------------------------------------------------
 * Utilidades de numeración (Nivel 7). Se usan tanto en los datos como en la UI
 * de la terminal, así la respuesta correcta nunca depende de un valor escrito
 * a mano que pudiera contener un error.
 * -------------------------------------------------------------------------- */

export const NOMBRE_BASE = { 2: 'Binario', 8: 'Octal', 10: 'Decimal', 16: 'Hexadecimal' };

/** Convierte un valor escrito en `baseOrigen` a un string en `baseDestino` (mayúsculas). */
export function convertirBase(valor, baseOrigen, baseDestino) {
  const n = parseInt(String(valor).trim(), baseOrigen);
  if (Number.isNaN(n)) return null;
  return n.toString(baseDestino).toUpperCase();
}

/** Divisiones sucesivas entre `base` (procedimiento del cuaderno, sección 7). */
export function pasosDivision(decimal, base = 2) {
  const dig = '0123456789ABCDEF';
  const pasos = [];
  let t = decimal;
  if (t === 0) return ['0 / ' + base + ' = 0, Residuo: 0'];
  while (t > 0) {
    const c = Math.floor(t / base);
    const r = t % base;
    pasos.push(`${t} / ${base} = ${c}, Residuo: ${dig[r]}`);
    t = c;
  }
  return pasos;
}

/** Suma de potencias (binario → decimal), idéntica al módulo Python del cuaderno. */
export function pasosPotencias(binario) {
  const pasos = [];
  let total = 0;
  const n = binario.length;
  [...binario].forEach((bit, i) => {
    const p = n - 1 - i;
    const v = Number(bit) * 2 ** p;
    total += v;
    pasos.push(`Bit ${bit} x 2^${p} = ${v}`);
  });
  pasos.push(`Suma total = ${total}`);
  return pasos;
}

/** Normaliza una respuesta del jugador para compararla (espacios, mayúsculas, ceros a la izquierda). */
export function normalizarRespuesta(texto, base) {
  const limpio = String(texto).replace(/[\s_]/g, '').toUpperCase();
  if (!limpio) return '';
  const n = parseInt(limpio, base);
  if (Number.isNaN(n) || n.toString(base).toUpperCase() !== limpio.replace(/^0+(?=.)/, '')) return limpio;
  return n.toString(base).toUpperCase();
}
