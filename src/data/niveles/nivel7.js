/**
 * NIVEL 7 — Sistemas de Numeración en Consola
 * Fuente: cuaderno `guia_fundamentos_redes.ipynb`, sección 7 (y glosario, sección 8).
 *
 * Las respuestas y los pasos de cada conversión se CALCULAN con las utilidades de `schema.js`
 * (nada escrito a mano), de modo que nunca puede haber un resultado equivocado en los datos.
 */
import { convertirBase, pasosDivision, pasosPotencias } from '../schema.js';

/** Procedimiento posicional (dígito × base^posición) para bases distintas de 2. Misma redacción que el cuaderno. */
function pasosPosicional(valor, base) {
  const digitos = [...String(valor).toUpperCase()];
  const n = digitos.length;
  let total = 0;
  const pasos = digitos.map((d, i) => {
    const p = n - 1 - i;
    const v = parseInt(d, base);
    const aporte = v * base ** p;
    total += aporte;
    const etiqueta = /[A-F]/.test(d) ? `${d}(${v})` : d;
    return `Dígito ${etiqueta} x ${base}^${p} = ${aporte}`;
  });
  pasos.push(`Suma total = ${total}`);
  return pasos;
}

/** Convierte "A = B" en una fila { k, v } para el visual de lista. */
const aFila = (texto, i) => {
  const [k, v] = texto.split(' = ');
  return { k: k ?? `Paso ${i + 1}`, v: v ?? '' };
};

const EJERCICIOS_GUIA = [
  ['4095', 10],
  ['11011', 2],
  ['5A79', 16],
  ['2467', 8],
];

export default {
  id: 7,
  slug: 'numeracion-consola',
  titulo: 'Sistemas de Numeración en Consola',
  modulo: 'Módulo 7 — Sistemas de Numeración y Conversión de Bases',
  fuente: ['7'],
  estacion: { id: 'consola', nombre: 'Terminal de Numeración', color: '#fb923c' },

  wiki: [
    {
      id: 'n7-sistemas',
      titulo: 'Los 4 sistemas de numeración',
      resumen: 'La guía trabaja con cuatro sistemas: decimal, binario, octal y hexadecimal. Cada uno se distingue por su base.',
      puntos: [
        'Decimal: base 10. Ejemplo de la guía: 4095.',
        'Binario: base 2, solo usa los dígitos 0 y 1. Ejemplo de la guía: 11011.',
        'Octal: base 8. Ejemplo de la guía: 2467.',
        'Hexadecimal: base 16; además de números usa letras. Ejemplo de la guía: 5A79.',
      ],
      tabla: {
        cabeceras: ['Sistema', 'Base', 'Ejemplo de la guía'],
        filas: [
          ['Decimal', '10', '4095'],
          ['Binario', '2', '11011'],
          ['Octal', '8', '2467'],
          ['Hexadecimal', '16', '5A79'],
        ],
      },
    },
    {
      id: 'n7-decimal-binario',
      titulo: 'Decimal a binario: divisiones sucesivas',
      resumen: 'Para pasar un decimal a binario se divide entre 2 una y otra vez y se anotan los residuos.',
      puntos: [
        'Divide el número entre 2 y anota el cociente y el residuo.',
        'Repite con cada cociente hasta llegar a 0.',
        'El binario se arma con los residuos en orden inverso (del último al primero).',
        'Ejemplo del cuaderno: 540 en decimal es 1000011100 en binario.',
      ],
    },
    {
      id: 'n7-binario-decimal',
      titulo: 'Binario a decimal: potencias de 2',
      resumen: 'Para pasar un binario a decimal se multiplica cada bit por 2 elevado a su posición y se suman los resultados.',
      puntos: [
        'La posición se cuenta de derecha a izquierda: el último bit es la potencia 0.',
        'Cada bit aporta bit x 2^posición.',
        'La suma de todos los aportes es el valor decimal.',
        'Ejemplo del cuaderno: 1000011100 suma 512 + 16 + 8 + 4 = 540.',
      ],
    },
    {
      id: 'n7-universal',
      titulo: 'El convertidor universal',
      resumen: 'El convertidor del cuaderno acepta un valor en base 2, 8, 10 o 16 y lo muestra en las otras bases. Siempre pasa primero por decimal.',
      puntos: [
        'Paso 1: convierte el valor de origen a entero decimal (base 10).',
        'Paso 2: desde el decimal obtiene binario, octal y hexadecimal.',
        'La tabla de abajo es la resolución de los ejercicios de la guía.',
      ],
      tabla: {
        cabeceras: ['Entrada', 'Decimal', 'Binario', 'Octal', 'Hexadecimal'],
        filas: EJERCICIOS_GUIA.map(([valor, base]) => [
          `${valor} (base ${base})`,
          convertirBase(valor, base, 10),
          convertirBase(valor, base, 2),
          convertirBase(valor, base, 8),
          convertirBase(valor, base, 16),
        ]),
      },
    },
    {
      id: 'n7-mac-bits',
      titulo: 'Bits y direcciones físicas',
      resumen: 'Un bit es un dígito binario. Las direcciones físicas de las tarjetas de red están hechas de bits.',
      puntos: [
        'MAC Address: dirección física única de 48 bits grabada en la tarjeta de red (NIC).',
        'Un bit solo toma dos valores, 0 o 1; por eso el binario es la base natural de las máquinas.',
        'En la consola del almacén convertirás valores entre binario, octal, decimal y hexadecimal.',
      ],
    },
  ],

  mentor: {
    saludo:
      'Esta es la Terminal de Numeración. Las máquinas piensan en bits, así que tú tienes que traducir. Mira cómo convierto 540 a binario y compruebo el resultado.',
    demo: {
      titulo: 'Cómo convertir 540 a binario y comprobarlo',
      pasos: [
        {
          titulo: 'Divisiones sucesivas entre 2',
          narracion: 'Divido 540 entre 2 y anoto cociente y residuo. Repito con cada cociente hasta llegar a 0.',
          visual: {
            tipo: 'lista',
            filas: pasosDivision(540, 2).map((texto, i) => ({ k: `Paso ${i + 1}`, v: texto })),
            resaltar: [],
          },
        },
        {
          titulo: 'Residuos en orden inverso',
          narracion: 'Leo los residuos de abajo hacia arriba: el último residuo queda primero. El resultado es 1000011100.',
          visual: { tipo: 'bits', bits: '1000011100', resaltar: [] },
        },
        {
          titulo: 'Compruebo con potencias de 2',
          narracion: 'Para comprobar, miro los bits en 1: pesan 512, 16, 8 y 4. Cada posición vale una potencia de 2.',
          visual: { tipo: 'bits', bits: '1000011100', resaltar: [0, 5, 6, 7] },
        },
        {
          titulo: 'Sumo los aportes',
          narracion: 'Sumo bit x 2^posición de cada bit. El total debe ser el decimal de partida: 540.',
          visual: {
            tipo: 'lista',
            filas: pasosPotencias('1000011100').map(aFila),
            resaltar: [10],
          },
        },
        {
          titulo: 'Cualquier base pasa por decimal',
          narracion: 'Con otras bases hago igual que el convertidor universal: primero a decimal y desde ahí a la base que necesito.',
          visual: {
            tipo: 'bloques',
            bloques: [
              { t: 'Valor de origen', s: 'Base 2, 8, 10 o 16' },
              { t: 'Decimal', s: 'Paso intermedio' },
              { t: 'Base destino', s: 'Binario, octal, hex' },
            ],
            resaltar: [1],
          },
        },
      ],
    },
  },

  tareas: [
    {
      id: 'n7-t1-metodo',
      tipo: 'seleccion',
      titulo: 'Elige el procedimiento',
      enunciado: 'El panel de la terminal muestra el decimal 540 y te pide su valor binario. ¿Qué procedimiento aplicas?',
      wiki: ['n7-decimal-binario', 'n7-binario-decimal'],
      porQue: 'Decimal a binario se hace con divisiones sucesivas entre 2 y leyendo los residuos en orden inverso; sumar potencias de 2 es el camino contrario.',
      opciones: [
        { id: 'a', texto: 'Sumar cada bit por su potencia de 2', error: 'Eso convierte de binario a decimal, el camino contrario. Aquí partes de un decimal.' },
        { id: 'b', texto: 'Dividir entre 2 sucesivamente y leer los residuos en orden inverso' },
        { id: 'c', texto: 'Escribir cada dígito decimal por separado en binario', error: 'El cuaderno no usa ese método: para pasar de decimal a binario se divide entre 2 y se invierten los residuos.' },
        { id: 'd', texto: 'Sumar los residuos de dividir entre 10', error: 'La base del binario es 2, no 10. Hay que dividir entre 2.' },
      ],
      correcta: 'b',
    },
    {
      id: 'n7-t2-dec-bin',
      tipo: 'conversion',
      titulo: 'Habilitar el puerto 4095',
      enunciado: 'El laboratorio asignó el valor decimal 4095 a un puerto, pero la consola lo acepta en binario. Conviértelo con divisiones sucesivas entre 2.',
      wiki: ['n7-decimal-binario'],
      porQue: 'Se divide 4095 entre 2 hasta llegar a 0 y los residuos, leídos en orden inverso, forman el binario.',
      desde: { base: 10, valor: '4095' },
      hacia: 2,
      respuesta: convertirBase('4095', 10, 2),
      pasos: pasosDivision(4095, 2),
    },
    {
      id: 'n7-t3-bin-dec',
      tipo: 'conversion',
      titulo: 'Leer una máscara binaria',
      enunciado: 'La terminal muestra el valor binario 11011 en una dirección física. Conviértelo a decimal sumando potencias de 2.',
      wiki: ['n7-binario-decimal'],
      porQue: 'Cada bit aporta bit x 2^posición, contando desde 0 por la derecha; la suma de aportes es el decimal.',
      desde: { base: 2, valor: '11011' },
      hacia: 10,
      respuesta: convertirBase('11011', 2, 10),
      pasos: pasosPotencias('11011'),
    },
    {
      id: 'n7-t4-hex-dec',
      tipo: 'conversion',
      titulo: 'Puerto en hexadecimal',
      enunciado: 'Un equipo reporta el puerto 5A79 en hexadecimal, pero el formulario de habilitación pide decimal. Conviértelo.',
      wiki: ['n7-sistemas', 'n7-universal'],
      porQue: 'El convertidor universal pasa primero el valor de origen a decimal; en hexadecimal cada dígito se multiplica por una potencia de 16.',
      desde: { base: 16, valor: '5A79' },
      hacia: 10,
      respuesta: convertirBase('5A79', 16, 10),
      pasos: pasosPosicional('5A79', 16),
    },
    {
      id: 'n7-t5-oct-dec',
      tipo: 'conversion',
      titulo: 'Código octal del rack',
      enunciado: 'La etiqueta del rack marca 2467 en octal. El inventario del almacén solo guarda decimales. ¿Qué número anotas?',
      wiki: ['n7-sistemas', 'n7-universal'],
      porQue: 'En octal (base 8) cada dígito se multiplica por una potencia de 8 y se suman los aportes para obtener el decimal.',
      desde: { base: 8, valor: '2467' },
      hacia: 10,
      respuesta: convertirBase('2467', 8, 10),
      pasos: pasosPosicional('2467', 8),
    },
    {
      id: 'n7-t6-dec-hex',
      tipo: 'conversion',
      titulo: 'Dirección en hexadecimal',
      enunciado: 'Para configurar la tarjeta, la consola necesita el decimal 4095 escrito en hexadecimal. Conviértelo.',
      wiki: ['n7-universal', 'n7-sistemas'],
      porQue: 'El convertidor universal muestra el mismo valor decimal en las otras bases; en hexadecimal el resultado se escribe en mayúsculas.',
      desde: { base: 10, valor: '4095' },
      hacia: 16,
      respuesta: convertirBase('4095', 10, 16),
      pasos: pasosDivision(4095, 16),
    },
    {
      id: 'n7-t7-bases',
      tipo: 'clasificar',
      titulo: 'Ubica cada pista en su sistema',
      enunciado: 'El manual de la terminal tiene pistas sueltas. Asigna cada pista al sistema de numeración que describe.',
      wiki: ['n7-sistemas', 'n7-decimal-binario', 'n7-universal'],
      porQue: 'Cada sistema se reconoce por su base y por los dígitos que admite, tal como lo resume la ficha de los 4 sistemas.',
      categorias: [
        { id: 'bin', nombre: 'Binario' },
        { id: 'oct', nombre: 'Octal' },
        { id: 'dec', nombre: 'Decimal' },
        { id: 'hex', nombre: 'Hexadecimal' },
      ],
      items: [
        { id: 'i1', texto: 'Sus únicas cifras son 0 y 1', categoria: 'bin', porQue: 'El binario es base 2: solo existen los dígitos 0 y 1 (ejemplo de la guía: 11011).' },
        { id: 'i2', texto: 'Cada posición pesa una potencia de 8', categoria: 'oct', porQue: 'El octal es base 8; su ejemplo en la guía es 2467.' },
        { id: 'i3', texto: 'Es la base intermedia a la que el convertidor universal lo pasa todo primero', categoria: 'dec', porQue: 'El convertidor del cuaderno convierte primero a entero decimal (base 10) y de ahí a las demás bases.' },
        { id: 'i4', texto: 'Admite letras, como la A de 5A79', categoria: 'hex', porQue: 'El hexadecimal es base 16 y, además de números, usa letras (5A79 en la guía).' },
        { id: 'i5', texto: 'Se obtiene leyendo en orden inverso los residuos de dividir entre 2', categoria: 'bin', porQue: 'Las divisiones sucesivas entre 2 producen el binario al invertir los residuos.' },
        { id: 'i6', texto: 'Su ejemplo en los ejercicios de la guía es 4095', categoria: 'dec', porQue: 'El ejercicio 4095 de la guía está escrito en base 10.' },
      ],
    },
    {
      id: 'n7-t8-mac',
      tipo: 'seleccion',
      titulo: 'Tamaño de la dirección física',
      enunciado: 'Para habilitar una tarjeta de red debes registrar su dirección MAC. ¿De cuántos bits es una dirección MAC?',
      wiki: ['n7-mac-bits'],
      porQue: 'El glosario define la MAC Address como una dirección física única de 48 bits grabada en la tarjeta de red (NIC).',
      opciones: [
        { id: 'a', texto: '8 bits', error: 'La MAC es de 48 bits; 8 bits son una fracción muy pequeña de una dirección física completa.' },
        { id: 'b', texto: '16 bits', error: 'La MAC es de 48 bits, no de 16.' },
        { id: 'c', texto: '48 bits' },
        { id: 'd', texto: '64 bits', error: 'La MAC es de 48 bits, no de 64.' },
      ],
      correcta: 'c',
    },
  ],

  comms: {
    inicio: [
      {
        de: 'jefe',
        tipo: 'mensaje',
        texto: 'Terminal de Numeración: aquí las máquinas hablan en binario. Mira la demo de Don Rufino y luego atiende al Laboratorio Kaqchikel.',
      },
      {
        de: 'cliente7',
        tipo: 'llamada',
        texto: 'Habla el Laboratorio Kaqchikel. Nos dieron los valores de los puertos en bases distintas: hexadecimal, octal y binario. Necesitamos pasarlos a decimal para habilitarlos. ¿Nos ayudan?',
      },
      {
        de: 'mentor',
        tipo: 'mensaje',
        texto: 'Recuerda: decimal a binario se divide entre 2 y se invierten los residuos; binario a decimal se suman potencias de 2.',
      },
    ],
    durante: [
      {
        de: 'mentor',
        tipo: 'mensaje',
        texto: 'Truco: el convertidor del almacén siempre pasa primero por decimal y de ahí a las otras bases. Haz lo mismo.',
      },
      {
        de: 'cliente7',
        tipo: 'mensaje',
        texto: 'Cada minuto con esos puertos cerrados retrasa un experimento. ¿Cómo va la conversión?',
      },
    ],
    final: [
      {
        de: 'cliente7',
        tipo: 'mensaje',
        texto: 'Puertos habilitados. Con tus conversiones el equipo ya acepta todos los valores. ¡Gracias!',
      },
      {
        de: 'jefe',
        tipo: 'mensaje',
        texto: 'Excelente. Subes a Ingeniero de Red. Te espera el examen final: un cliente corporativo con caída total.',
      },
    ],
    consultaTecnica: {
      de: 'cliente7',
      pregunta: 'El formulario de habilitación solo acepta decimal, pero el puerto nos llegó como 5A79. ¿Cuál es el problema y cómo lo vas a resolver?',
      opciones: [
        {
          id: 'a',
          texto: 'Es un asunto de números. Lo reviso con una calculadora y ya.',
          calidad: 'vaga',
          feedback: 'Falta precisión. Reformula: dime en qué base viene el valor, a cuál debe pasar y qué procedimiento usarás.',
        },
        {
          id: 'b',
          texto: 'El valor está en hexadecimal (base 16) y el formulario pide decimal. Lo convierto sumando cada dígito por su potencia de 16 y obtengo 23161, que es lo que ingreso.',
          calidad: 'excelente',
          feedback: 'Correcto. Identificaste la base de origen, la de destino y el procedimiento. 5A79 en hexadecimal es 23161 en decimal. Explicación clara y profesional.',
        },
        {
          id: 'c',
          texto: 'Le quito la letra A y escribo 579 en el formulario.',
          calidad: 'incorrecta',
          feedback: 'La A forma parte del valor hexadecimal, no se puede quitar. Hay que convertir toda la cifra de base 16 a base 10. Revisa la ficha del convertidor universal y reformula.',
        },
        {
          id: 'd',
          texto: 'Ingreso el valor tal cual y pruebo si el sistema lo acepta.',
          calidad: 'vaga',
          feedback: 'Probar a ciegas no es un plan. Reformula indicando la base del valor, la base que pide el formulario y cómo harás la conversión.',
        },
      ],
    },
  },

  recompensa: {
    rango: 'Ingeniero de Red',
    herramienta: {
      id: 'consola-terminal',
      nombre: 'Consola Terminal',
      descripcion: 'Terminal portátil que convierte valores entre binario, octal, decimal y hexadecimal y muestra el procedimiento paso a paso.',
    },
    creditos: 400,
    reputacion: 70,
    mesa: { id: 'teclado-led', nombre: 'Teclado retroiluminado' },
  },
};
