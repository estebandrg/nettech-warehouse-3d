/**
 * NIVEL 1 — Fundamentos y Señales
 * Fuente: guia_fundamentos_redes.ipynb, sección 1.1 (Conceptos Fundamentales).
 */
export default {
  id: 1,
  slug: 'fundamentos-senales',
  titulo: 'Fundamentos y Señales',
  modulo: 'Módulo 1 — Antecedentes Básicos y Redes de Computadoras',
  fuente: ['1.1'],
  estacion: { id: 'senales', nombre: 'Estación de Señales y Módems', color: '#22d3ee' },

  /* ------------------------------------------------------------- NetWiki */
  wiki: [
    {
      id: 'n1-telecom',
      titulo: 'Telecomunicaciones',
      resumen: 'Comunicación a distancia mediante la transmisión y recepción de señales electromagnéticas u ópticas.',
      puntos: [
        'Telecomunicaciones = comunicación a distancia.',
        'Se logra transmitiendo y recibiendo señales electromagnéticas u ópticas.',
        'En todo enlace hay un transmisor (quien envía) y uno o más receptores (quienes reciben).',
      ],
    },
    {
      id: 'n1-modalidades',
      titulo: 'Modalidades de transmisión',
      resumen: 'Según cuántos equipos participan, el enlace puede ser punto a punto o punto a multipunto.',
      puntos: [
        'Punto a punto: enlace exclusivo entre dos equipos, un transmisor y un receptor.',
        'Punto a multipunto: un transmisor se comunica con múltiples receptores.',
        'Teledifusión / radiodifusión: variante de punto a multipunto unidireccional, del emisor hacia los receptores.',
      ],
      tabla: {
        cabeceras: ['Modalidad', 'Equipos involucrados', 'Sentido'],
        filas: [
          ['Punto a punto', 'Un transmisor y un receptor', 'Enlace exclusivo entre los dos'],
          ['Punto a multipunto', 'Un transmisor y múltiples receptores', 'Del transmisor a los receptores'],
          ['Teledifusión / radiodifusión', 'Un emisor y muchos receptores', 'Unidireccional: del emisor a los receptores'],
        ],
      },
    },
    {
      id: 'n1-banda-vocal',
      titulo: 'Banda vocal (300–3000 Hz)',
      resumen: 'La red telefónica tradicional está optimizada para la voz humana en el rango de 300 a 3000 Hz.',
      puntos: [
        'Banda vocal: rango de 300 a 3000 Hz, el de la voz humana.',
        'La red telefónica tradicional está optimizada para ese rango.',
        'Las señales digitales binarias sufren distorsión en este medio.',
        'Por eso no se conectan datos digitales directamente a la línea: se necesita un módem.',
      ],
      tabla: {
        cabeceras: ['Parámetro', 'Valor'],
        filas: [
          ['Frecuencia mínima de la banda vocal', '300 Hz'],
          ['Frecuencia máxima de la banda vocal', '3000 Hz'],
          ['Señal que se distorsiona en la línea', 'Señal digital binaria'],
        ],
      },
    },
    {
      id: 'n1-modem',
      titulo: 'Modulación, demodulación y módem',
      resumen: 'El módem (Modulador-Demodulador) convierte datos digitales a analógicos y viceversa.',
      puntos: [
        'Para enviar datos digitales por líneas telefónicas analógicas se modifica una onda portadora de frecuencia fija.',
        'Modular: el módem transmisor adapta la señal digital sobre la onda portadora.',
        'Demodular: el módem receptor recupera los datos digitales.',
        'Módem = Modulador-Demodulador: convierte datos digitales a analógicos y viceversa.',
      ],
    },
  ],

  /* ------------------------------------------------------------- Mentor */
  mentor: {
    saludo:
      'Bienvenido, pasante. Antes de tocar un cable hay que entender qué señal viaja y por qué medio. Mira la demostración y luego repite el procedimiento por tu cuenta.',
    demo: {
      titulo: 'Preparar la línea del Café Aurora',
      pasos: [
        {
          titulo: 'Enlace punto a punto',
          narracion: 'Primero identifica el enlace. Punto a punto es un enlace exclusivo entre dos equipos: un transmisor y un receptor.',
          visual: { tipo: 'bloques', bloques: [{ t: 'Transmisor' }, { t: 'Receptor' }], resaltar: [0, 1] },
        },
        {
          titulo: 'Enlace punto a multipunto',
          narracion: 'Aquí un transmisor atiende a varios receptores. La teledifusión y la radiodifusión son esto mismo, pero en un solo sentido.',
          visual: {
            tipo: 'bloques',
            bloques: [{ t: 'Transmisor' }, { t: 'Receptor A' }, { t: 'Receptor B' }, { t: 'Receptor C' }],
            resaltar: [0],
          },
        },
        {
          titulo: 'Regula el filtro: banda vocal',
          narracion: 'La red telefónica está optimizada para la voz humana: de 300 a 3000 Hz. Anota los dos límites antes de ajustar el filtro.',
          visual: {
            tipo: 'lista',
            filas: [
              { k: 'Banda vocal', v: '300 a 3000 Hz' },
              { k: 'Frecuencia mínima', v: '300 Hz' },
              { k: 'Frecuencia máxima', v: '3000 Hz' },
            ],
            resaltar: [1, 2],
          },
        },
        {
          titulo: 'La señal digital',
          narracion: 'Los datos del cliente son bits: ceros y unos. Estas señales digitales binarias sufren distorsión en la línea telefónica.',
          visual: { tipo: 'bits', bits: '1011', resaltar: [0, 2, 3] },
        },
        {
          titulo: 'Instala el módem',
          narracion: 'El módem modula una onda portadora de frecuencia fija para cruzar la línea analógica. El otro módem demodula y recupera los datos.',
          visual: {
            tipo: 'bloques',
            bloques: [
              { t: 'Datos digitales' },
              { t: 'Módem', s: 'modula' },
              { t: 'Línea telefónica analógica' },
              { t: 'Módem', s: 'demodula' },
              { t: 'Datos digitales' },
            ],
            resaltar: [1, 3],
          },
        },
      ],
    },
  },

  /* -------------------------------------------------------------- Tareas */
  tareas: [
    {
      id: 'n1-t1-enlaces',
      tipo: 'clasificar',
      titulo: 'Clasifica los enlaces del almacén',
      enunciado: 'Llegaron seis solicitudes de clientes. Arrastra cada una a la modalidad de transmisión que le corresponde.',
      wiki: ['n1-modalidades'],
      porQue:
        'Punto a punto es un enlace exclusivo entre dos equipos; punto a multipunto es un transmisor con múltiples receptores, y la teledifusión es su variante unidireccional.',
      categorias: [
        { id: 'pp', nombre: 'Punto a punto' },
        { id: 'pm', nombre: 'Punto a multipunto' },
      ],
      items: [
        {
          id: 'i1',
          texto: 'Línea exclusiva entre la caja del Café Aurora y su banco: solo dos equipos.',
          categoria: 'pp',
          porQue: 'Es un enlace exclusivo entre dos equipos.',
        },
        {
          id: 'i2',
          texto: 'Una emisora de radio envía su programa a todos los receptores de la ciudad.',
          categoria: 'pm',
          porQue: 'La radiodifusión es punto a multipunto unidireccional: del emisor a los receptores.',
        },
        {
          id: 'i3',
          texto: 'Un transmisor y un receptor con un enlace exclusivo entre ellos.',
          categoria: 'pp',
          porQue: 'Un enlace exclusivo entre transmisor y receptor es punto a punto.',
        },
        {
          id: 'i4',
          texto: 'Un canal de televisión transmite su señal a muchos televisores (teledifusión).',
          categoria: 'pm',
          porQue: 'La teledifusión es una variante de punto a multipunto, en un solo sentido.',
        },
        {
          id: 'i5',
          texto: 'Un transmisor se comunica con múltiples receptores a la vez.',
          categoria: 'pm',
          porQue: 'Un transmisor con múltiples receptores es la definición de punto a multipunto.',
        },
        {
          id: 'i6',
          texto: 'Un enlace entre la oficina central y un único equipo remoto, solo entre esos dos.',
          categoria: 'pp',
          porQue: 'Solo participan dos equipos en un enlace exclusivo: punto a punto.',
        },
      ],
    },
    {
      id: 'n1-t2-definicion',
      tipo: 'seleccion',
      titulo: 'Definición de telecomunicaciones',
      enunciado: 'Marta te pregunta por el chat: "¿Qué son las telecomunicaciones?" Elige la definición correcta del manual.',
      wiki: ['n1-telecom'],
      porQue: 'La guía define las telecomunicaciones como comunicación a distancia mediante la transmisión y recepción de señales electromagnéticas u ópticas.',
      opciones: [
        {
          id: 'a',
          texto: 'Comunicación a distancia mediante la transmisión y recepción de señales electromagnéticas u ópticas.',
        },
        {
          id: 'b',
          texto: 'Conexión de computadoras con cables dentro de un mismo edificio.',
          error: 'Limitarlo a cables dentro de un edificio deja fuera lo esencial: son comunicación a distancia con señales electromagnéticas u ópticas.',
        },
        {
          id: 'c',
          texto: 'Convertir datos digitales en analógicos y viceversa.',
          error: 'Eso lo hace un módem (Modulador-Demodulador). Las telecomunicaciones son más amplias: comunicación a distancia con señales electromagnéticas u ópticas.',
        },
      ],
      correcta: 'a',
    },
    {
      id: 'n1-t3-teledifusion',
      tipo: 'seleccion',
      titulo: 'Radio comunitaria',
      enunciado: 'Una radio comunitaria emite su programa y todos los receptores lo escuchan, sin enviar nada de vuelta. ¿Qué modalidad de transmisión es?',
      wiki: ['n1-modalidades'],
      porQue: 'La teledifusión / radiodifusión es una variante de punto a multipunto unidireccional (del emisor a los receptores).',
      opciones: [
        {
          id: 'a',
          texto: 'Punto a punto',
          error: 'Punto a punto es un enlace exclusivo entre dos equipos; aquí hay un emisor para muchos receptores.',
        },
        {
          id: 'b',
          texto: 'Teledifusión / radiodifusión: punto a multipunto unidireccional',
        },
        {
          id: 'c',
          texto: 'Módem',
          error: 'El módem es un dispositivo que modula y demodula señales, no una modalidad de transmisión.',
        },
        {
          id: 'd',
          texto: 'Banda vocal',
          error: 'La banda vocal (300 a 3000 Hz) es el rango de frecuencias de la voz en la red telefónica, no una modalidad de enlace.',
        },
      ],
      correcta: 'b',
    },
    {
      id: 'n1-t4-filtro',
      tipo: 'rango',
      titulo: 'Ajusta el filtro de banda vocal',
      enunciado: 'Configura el filtro de la estación para dejar pasar solo la banda vocal de la red telefónica tradicional. Indica la frecuencia mínima y la máxima, en Hz.',
      wiki: ['n1-banda-vocal'],
      porQue:
        'La red telefónica tradicional está optimizada para la voz humana en el rango de 300 a 3000 Hz, y las señales digitales binarias sufren distorsión en ese medio.',
      campos: [
        { id: 'f1', etiqueta: 'Frecuencia mínima', unidad: 'Hz', correcto: 300, tolerancia: 0 },
        { id: 'f2', etiqueta: 'Frecuencia máxima', unidad: 'Hz', correcto: 3000, tolerancia: 0 },
      ],
    },
    {
      id: 'n1-t5-modulacion',
      tipo: 'ordenar',
      titulo: 'Camino de los datos por la línea telefónica',
      enunciado: 'Ordena el recorrido de los datos digitales del Café Aurora cuando viajan por una línea telefónica analógica.',
      wiki: ['n1-modem'],
      porQue:
        'Para enviar datos digitales por líneas analógicas el módem modifica una onda portadora de frecuencia fija (modula) y el módem receptor recupera los datos (demodula).',
      elementos: [
        { id: 'e1', texto: 'Datos digitales del equipo transmisor' },
        { id: 'e2', texto: 'El módem modula una onda portadora de frecuencia fija' },
        { id: 'e3', texto: 'La señal viaja por la línea telefónica analógica' },
        { id: 'e4', texto: 'El módem receptor demodula la señal' },
        { id: 'e5', texto: 'Datos digitales recuperados en el equipo receptor' },
      ],
    },
    {
      id: 'n1-t6-modem',
      tipo: 'seleccion',
      titulo: 'Instala el dispositivo correcto',
      enunciado: 'El Café Aurora quiere enviar datos digitales por su línea telefónica analógica. ¿Qué instalas en cada extremo?',
      wiki: ['n1-modem', 'n1-banda-vocal'],
      porQue:
        'Las señales digitales binarias sufren distorsión en la banda vocal; el módem convierte datos digitales a analógicos y viceversa mediante una onda portadora.',
      opciones: [
        { id: 'a', texto: 'Un módem (Modulador-Demodulador)' },
        {
          id: 'b',
          texto: 'Conectar la salida digital directo a la línea telefónica',
          error: 'La línea está optimizada para voz (300 a 3000 Hz) y las señales digitales binarias sufren distorsión en ese medio. Hace falta modularlas con un módem.',
        },
        {
          id: 'c',
          texto: 'Un enlace punto a multipunto',
          error: 'Punto a multipunto es una modalidad de transmisión (un transmisor, varios receptores); no convierte señales digitales en analógicas.',
        },
        {
          id: 'd',
          texto: 'Un filtro que permita pasar todas las frecuencias',
          error: 'La red telefónica tradicional está optimizada para la banda vocal (300 a 3000 Hz): un filtro no cambia eso. El módem adapta los datos digitales a esa banda.',
        },
      ],
      correcta: 'a',
    },
  ],

  /* --------------------------------------------------------------- Comms */
  comms: {
    inicio: [
      {
        de: 'jefe',
        tipo: 'mensaje',
        texto:
          'Bienvenido al almacén, pasante. Soy Marta Quiroga, Jefa de Operaciones. Tu primer trabajo: la caja del Café Aurora no logra enviar datos por su línea telefónica. Habla con Don Rufino y revisa NetWiki.',
      },
      {
        de: 'cliente1',
        tipo: 'llamada',
        texto:
          'Buenas, habla Café Aurora. Nuestra caja envía datos digitales por la línea telefónica y llegan distorsionados. Esa línea solo la usábamos para llamadas de voz. ¿Pueden ayudarnos?',
      },
      {
        de: 'mentor',
        tipo: 'mensaje',
        texto: 'Pasante, pasa por la Estación de Señales y Módems. Te muestro el procedimiento paso a paso y después lo repites tú.',
      },
    ],
    durante: [
      {
        de: 'jefe',
        tipo: 'mensaje',
        texto: 'Antes de intervenir quiero tu diagnóstico. Respóndeme con claridad en la app Comms: ¿cuál es el problema y cómo lo vas a resolver?',
      },
    ],
    final: [
      {
        de: 'cliente1',
        tipo: 'llamada',
        texto: 'Soy del Café Aurora: la caja ya envía los datos sin distorsión. ¡Gracias, pasante!',
      },
      {
        de: 'jefe',
        tipo: 'mensaje',
        texto: 'Buen primer trabajo. Pasas a Pasante Certificado y recibes tu Multímetro Digital. Mañana empiezas con los dispositivos de interconexión.',
      },
    ],
    consultaTecnica: {
      de: 'jefe',
      pregunta: '¿Cuál es el problema en la línea del Café Aurora y cómo lo vas a resolver?',
      opciones: [
        {
          id: 'a',
          calidad: 'vaga',
          texto: 'La línea del café anda mal. Voy a revisarla y probar cosas hasta que funcione.',
          feedback:
            'Eso es demasiado vago. Dime qué señal viaja, por qué falla en ese medio y qué dispositivo usarás. Revisa NetWiki sobre banda vocal y módem y reformula.',
        },
        {
          id: 'b',
          calidad: 'incorrecta',
          texto: 'Hay que conectar la salida digital directo a la línea telefónica: la señal binaria pasa sin problema.',
          feedback:
            'No es correcto. La red telefónica está optimizada para voz (300 a 3000 Hz) y las señales digitales binarias sufren distorsión en ese medio. Reformula con la solución adecuada.',
        },
        {
          id: 'c',
          calidad: 'excelente',
          texto:
            'La línea telefónica es analógica y está optimizada para voz (300–3000 Hz), por eso la señal digital binaria se distorsiona. Instalaré un módem en cada extremo: uno modula la portadora y el otro demodula.',
          feedback: 'Exacto: causa técnica, medio afectado y solución con módem. Así se reporta a un cliente. Sumas bonificación de reputación.',
        },
        {
          id: 'd',
          calidad: 'vaga',
          texto: 'Es un problema de señales. Pondré un aparato que convierta cosas.',
          feedback: 'Falta precisión. ¿Qué convierte, de qué a qué y por qué hace falta? Nombra el dispositivo y explica la modulación y demodulación.',
        },
      ],
    },
  },

  /* ---------------------------------------------------------- Recompensa */
  recompensa: {
    rango: 'Pasante Certificado',
    herramienta: {
      id: 'multimetro',
      nombre: 'Multímetro Digital',
      descripcion: 'Comprueba que haya señal en el enlace: emite un pitido cuando el circuito está completo.',
    },
    creditos: 100,
    reputacion: 40,
    mesa: { id: 'monitor', nombre: 'Monitor de trabajo' },
  },
};
