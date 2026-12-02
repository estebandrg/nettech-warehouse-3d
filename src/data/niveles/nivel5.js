/**
 * NIVEL 5 — Diagnóstico por Capas (Modelo OSI)
 * Fuente: cuaderno `guia_fundamentos_redes.ipynb`, sección 5.
 */
export default {
  id: 5,
  slug: 'diagnostico-osi',
  titulo: 'Diagnóstico por Capas (Modelo OSI)',
  modulo: 'Módulo 5 — Modelo de Referencia OSI',
  fuente: ['5'],
  estacion: { id: 'osi', nombre: 'Laboratorio OSI', color: '#f472b6' },

  wiki: [
    {
      id: 'n5-modelo',
      titulo: 'El Modelo OSI de 7 capas',
      resumen: 'Modelo de referencia creado por la ISO en 1980 para organizar la arquitectura de una red en 7 capas.',
      puntos: [
        'ISO es la Organización Internacional de Normalización; creó el modelo OSI en 1980.',
        'Es un modelo de referencia con 7 capas, numeradas de la 1 (Física) a la 7 (Aplicación).',
        'Cada capa cumple una función propia: para diagnosticar, identificas qué función falla y en qué capa vive.',
      ],
      tabla: {
        cabeceras: ['Capa', 'Nombre', 'Función en una frase'],
        filas: [
          ['1', 'Física', 'Especificaciones eléctricas, mecánicas y medio de transmisión de bits.'],
          ['2', 'Enlace de Datos', 'Transmisión libre de errores en un mismo segmento local con tramas y direcciones MAC.'],
          ['3', 'Red', 'Enrutamiento y direccionamiento lógico (IP) entre subredes.'],
          ['4', 'Transporte', 'Comunicación extremo a extremo: segmentación, reensamblaje, control de flujo y puertos.'],
          ['5', 'Sesión', 'Establece, mantiene, sincroniza y cierra sesiones de diálogo.'],
          ['6', 'Presentación', 'Formato, sintaxis, traducción, compresión y cifrado de datos.'],
          ['7', 'Aplicación', 'Interfaz directa con los programas del usuario final.'],
        ],
      },
    },
    {
      id: 'n5-fisica-enlace',
      titulo: 'Capas 1 y 2: Física y Enlace de Datos',
      resumen: 'La capa Física mueve los bits por el medio; la de Enlace los organiza en tramas dentro de un segmento local.',
      puntos: [
        'Capa 1 Física: niveles de voltaje, conectores, cables y el medio de transmisión de bits.',
        'Capa 2 Enlace de Datos: asegura una transmisión libre de errores en un mismo segmento local.',
        'La capa 2 trabaja con tramas y con direcciones físicas (MAC).',
        'Pista de diagnóstico: voltajes, conectores o cables apuntan a la capa 1; tramas o direcciones MAC apuntan a la capa 2.',
      ],
    },
    {
      id: 'n5-subcapas',
      titulo: 'Subcapas LLC y MAC',
      resumen: 'La capa 2 se divide en dos subcapas con tareas distintas.',
      puntos: [
        'LLC (Logical Link Control): control de flujo y de errores para los protocolos de las capas superiores.',
        'MAC (Media Access Control): control de acceso al medio físico compartido.',
        'La dirección MAC es una dirección física única de 48 bits grabada en la tarjeta de red (NIC).',
      ],
      tabla: {
        cabeceras: ['Subcapa', 'Nombre completo', 'Qué controla'],
        filas: [
          ['LLC', 'Logical Link Control', 'Flujo y errores para protocolos superiores'],
          ['MAC', 'Media Access Control', 'Acceso al medio físico compartido'],
        ],
      },
    },
    {
      id: 'n5-red-transporte',
      titulo: 'Capas 3 y 4: Red y Transporte',
      resumen: 'La capa Red lleva el paquete de origen a destino; la capa Transporte cuida la comunicación de extremo a extremo.',
      puntos: [
        'Capa 3 Red: encaminamiento (enrutamiento) y direccionamiento lógico con direcciones IP, a través de múltiples subredes.',
        'Capa 4 Transporte: control de la comunicación extremo a extremo entre hosts.',
        'La capa 4 realiza segmentación, reensamblaje, control de flujo y multiplexación por puertos.',
        'Los protocolos de la capa 4 son TCP y UDP.',
      ],
    },
    {
      id: 'n5-superiores',
      titulo: 'Capas 5, 6 y 7: Sesión, Presentación y Aplicación',
      resumen: 'Las tres capas superiores gestionan el diálogo, el formato de los datos y la interfaz con el usuario.',
      puntos: [
        'Capa 5 Sesión: establecimiento, mantenimiento, sincronización y cierre de sesiones de diálogo entre aplicaciones.',
        'Capa 6 Presentación: formato de datos, sintaxis y traducción (ASCII, Unicode, Endianness), compresión y cifrado (SSL/TLS).',
        'Capa 7 Aplicación: interfaz directa con los programas del usuario final (HTTP, HTTPS, FTP, SMTP, DNS, DHCP).',
      ],
    },
  ],

  mentor: {
    saludo:
      'Bienvenido al Laboratorio OSI. Hoy aprendes a leer un paquete dañado como un médico lee una radiografía: ubicas la capa que falla. Mira la demostración y luego usa el escáner.',
    demo: {
      titulo: 'Ubicar la falla con el escáner portátil',
      pasos: [
        {
          titulo: 'Las 7 capas, de abajo hacia arriba',
          narracion: 'Todo diagnóstico parte del mapa: Física, Enlace, Red, Transporte, Sesión, Presentación y Aplicación. El escáner te dice qué función no se cumple.',
          visual: {
            tipo: 'bloques',
            bloques: [
              { t: '1 Física' },
              { t: '2 Enlace' },
              { t: '3 Red' },
              { t: '4 Transporte' },
              { t: '5 Sesión' },
              { t: '6 Presentación' },
              { t: '7 Aplicación' },
            ],
            resaltar: [],
          },
        },
        {
          titulo: 'Pistas de las capas inferiores',
          narracion: 'Voltajes, conectores y cables apuntan a la capa 1. Tramas y direcciones MAC, a la capa 2. Direcciones IP y rutas, a la capa 3.',
          visual: {
            tipo: 'lista',
            filas: [
              { k: 'Voltaje, conector, cable', v: 'Capa 1 · Física' },
              { k: 'Trama, dirección MAC', v: 'Capa 2 · Enlace de Datos' },
              { k: 'Dirección IP, ruta', v: 'Capa 3 · Red' },
            ],
            resaltar: [1],
          },
        },
        {
          titulo: 'La capa 2 tiene dos subcapas',
          narracion: 'Si el síntoma es control de flujo y de errores, piensa en LLC. Si es el acceso al medio compartido, piensa en MAC.',
          visual: {
            tipo: 'bloques',
            bloques: [
              { t: 'LLC', s: 'Control de flujo y errores' },
              { t: 'MAC', s: 'Acceso al medio físico' },
            ],
            resaltar: [1],
          },
        },
        {
          titulo: 'Pistas de las capas superiores',
          narracion: 'Puertos y segmentos son de Transporte; el diálogo entre programas, de Sesión; formatos y cifrado, de Presentación; HTTP o DNS, de Aplicación.',
          visual: {
            tipo: 'lista',
            filas: [
              { k: 'Puertos, segmentos, TCP/UDP', v: 'Capa 4 · Transporte' },
              { k: 'Inicio y cierre del diálogo', v: 'Capa 5 · Sesión' },
              { k: 'ASCII, Unicode, SSL/TLS', v: 'Capa 6 · Presentación' },
              { k: 'HTTP, FTP, DNS, DHCP', v: 'Capa 7 · Aplicación' },
            ],
            resaltar: [2],
          },
        },
        {
          titulo: 'El veredicto del escáner',
          narracion: 'Lee el síntoma, busca su pista y asigna la capa. Con la capa identificada sabes qué revisar y qué dejar en paz.',
          visual: {
            tipo: 'bloques',
            bloques: [
              { t: 'Síntoma', s: 'Qué muestra el paquete' },
              { t: 'Pista', s: 'Función involucrada' },
              { t: 'Capa', s: 'Veredicto' },
            ],
            resaltar: [2],
          },
        },
      ],
    },
  },

  tareas: [
    {
      id: 'n5-t1-orden',
      tipo: 'ordenar',
      titulo: 'Armar la pila OSI',
      enunciado: 'El estante de capas se cayó. Ordena las 7 capas del modelo OSI desde la capa 1 hasta la capa 7.',
      wiki: ['n5-modelo'],
      porQue:
        'El cuaderno numera el modelo OSI creado por la ISO en 1980: 1 Física, 2 Enlace de Datos, 3 Red, 4 Transporte, 5 Sesión, 6 Presentación y 7 Aplicación.',
      elementos: [
        { id: 'e1', texto: 'Física' },
        { id: 'e2', texto: 'Enlace de Datos' },
        { id: 'e3', texto: 'Red' },
        { id: 'e4', texto: 'Transporte' },
        { id: 'e5', texto: 'Sesión' },
        { id: 'e6', texto: 'Presentación' },
        { id: 'e7', texto: 'Aplicación' },
      ],
    },
    {
      id: 'n5-t2-fallas',
      tipo: 'clasificar',
      titulo: 'Fallas por capa (1 a 4)',
      enunciado: 'El escáner portátil marca ocho fallas en el estante. Lleva cada falla a la capa OSI donde ocurre.',
      wiki: ['n5-modelo', 'n5-fisica-enlace', 'n5-subcapas', 'n5-red-transporte'],
      porQue:
        'Física: voltajes, conectores y cables. Enlace: tramas y MAC (LLC/MAC). Red: enrutamiento e IP. Transporte: segmentación, reensamblaje, control de flujo y puertos (TCP/UDP).',
      categorias: [
        { id: 'c1', nombre: 'Capa 1 · Física' },
        { id: 'c2', nombre: 'Capa 2 · Enlace de Datos' },
        { id: 'c3', nombre: 'Capa 3 · Red' },
        { id: 'c4', nombre: 'Capa 4 · Transporte' },
      ],
      items: [
        { id: 'i1', texto: 'Un conector tiene los pines doblados y no hace contacto.', categoria: 'c1', porQue: 'Los conectores y los cables pertenecen a la capa Física.' },
        { id: 'i2', texto: 'El nivel de voltaje que llega por el cable no cumple la especificación eléctrica.', categoria: 'c1', porQue: 'La capa Física define las especificaciones eléctricas y mecánicas.' },
        { id: 'i3', texto: 'Una trama llega con una dirección MAC de destino equivocada.', categoria: 'c2', porQue: 'Las tramas y las direcciones físicas MAC son de la capa de Enlace de Datos.' },
        { id: 'i4', texto: 'En un mismo segmento local fallan el control de flujo y de errores (LLC).', categoria: 'c2', porQue: 'LLC es una subcapa de la capa 2 y se encarga del control de flujo y errores.' },
        { id: 'i5', texto: 'Un paquete no encuentra el camino hacia otra subred porque el enrutamiento falla.', categoria: 'c3', porQue: 'El enrutamiento entre subredes es función de la capa de Red.' },
        { id: 'i6', texto: 'Una dirección IP lógica está mal asignada y el paquete no llega a su destino.', categoria: 'c3', porQue: 'El direccionamiento lógico (direcciones IP) corresponde a la capa de Red.' },
        { id: 'i7', texto: 'Los segmentos de un mensaje llegan, pero no se reensamblan bien en el destino.', categoria: 'c4', porQue: 'La segmentación y el reensamblaje son funciones de la capa de Transporte.' },
        { id: 'i8', texto: 'Los datos no se entregan al puerto correcto del equipo destino.', categoria: 'c4', porQue: 'La multiplexación por puertos (TCP y UDP) pertenece a la capa de Transporte.' },
      ],
    },
    {
      id: 'n5-t3-cifrado',
      tipo: 'seleccion',
      titulo: 'Datos cifrados ilegibles',
      enunciado: 'El escáner muestra un paquete cuyo contenido llega cifrado con SSL/TLS, pero el receptor no logra interpretarlo. ¿En qué capa OSI está la falla?',
      wiki: ['n5-superiores', 'n5-modelo'],
      porQue: 'Según el cuaderno, la capa 6 Presentación se ocupa del formato de datos, la traducción, la compresión y el cifrado (SSL/TLS).',
      opciones: [
        { id: 'a', texto: 'Capa 4 · Transporte', error: 'Transporte controla la comunicación extremo a extremo (TCP/UDP, puertos); el cifrado de los datos no es su función.' },
        { id: 'b', texto: 'Capa 5 · Sesión', error: 'Sesión establece, sincroniza y cierra diálogos entre aplicaciones; el cifrado no le corresponde.' },
        { id: 'c', texto: 'Capa 6 · Presentación' },
        { id: 'd', texto: 'Capa 7 · Aplicación', error: 'Aplicación es la interfaz con el programa del usuario (HTTP, FTP...); el cifrado SSL/TLS se asigna a Presentación.' },
      ],
      correcta: 'c',
    },
    {
      id: 'n5-t4-sesion',
      tipo: 'seleccion',
      titulo: 'Diálogo que se corta',
      enunciado: 'El escáner indica que dos aplicaciones iniciaron un diálogo, pero este se interrumpe sin sincronización ni cierre ordenado. ¿Qué capa OSI revisas?',
      wiki: ['n5-superiores', 'n5-red-transporte'],
      porQue: 'La capa 5 Sesión se encarga de establecer, mantener, sincronizar y cerrar las sesiones de diálogo entre aplicaciones.',
      opciones: [
        { id: 'a', texto: 'Capa 1 · Física', error: 'La capa Física solo trata voltajes, conectores, cables y el medio de transmisión de bits.' },
        { id: 'b', texto: 'Capa 5 · Sesión' },
        { id: 'c', texto: 'Capa 4 · Transporte', error: 'Transporte maneja segmentación, reensamblaje, flujo y puertos entre hosts; el diálogo entre aplicaciones lo gestiona Sesión.' },
        { id: 'd', texto: 'Capa 3 · Red', error: 'Red se ocupa del enrutamiento y de las direcciones IP, no de abrir, sincronizar o cerrar diálogos.' },
      ],
      correcta: 'b',
    },
    {
      id: 'n5-t5-dns',
      tipo: 'seleccion',
      titulo: 'Consulta DNS sin respuesta',
      enunciado: 'El escáner captura una consulta DNS que nunca recibe respuesta en una estación de trabajo. Según el cuaderno, ¿a qué capa OSI pertenece DNS?',
      wiki: ['n5-superiores', 'n5-modelo'],
      porQue: 'El cuaderno lista DNS junto a HTTP, HTTPS, FTP, SMTP y DHCP como protocolos de la capa 7 Aplicación.',
      opciones: [
        { id: 'a', texto: 'Capa 7 · Aplicación' },
        { id: 'b', texto: 'Capa 3 · Red', error: 'La capa de Red usa direcciones IP y enrutamiento; DNS no aparece entre sus funciones en el cuaderno.' },
        { id: 'c', texto: 'Capa 4 · Transporte', error: 'Transporte agrupa TCP y UDP; DNS figura en la lista de la capa de Aplicación.' },
        { id: 'd', texto: 'Capa 2 · Enlace de Datos', error: 'Enlace trabaja con tramas y direcciones MAC en un segmento local; no con protocolos como DNS.' },
      ],
      correcta: 'a',
    },
    {
      id: 'n5-t6-subcapa',
      tipo: 'seleccion',
      titulo: 'Choque en el medio compartido',
      enunciado: 'Varios equipos de un segmento intentan usar a la vez el medio físico compartido y se pierde el control de acceso. ¿Qué subcapa de la capa 2 se encarga de esto?',
      wiki: ['n5-subcapas', 'n5-fisica-enlace'],
      porQue: 'La subcapa MAC (Media Access Control) controla el acceso al medio físico compartido; LLC se ocupa del flujo y de los errores.',
      opciones: [
        { id: 'a', texto: 'Capa 1 · Física', error: 'La capa Física no decide quién usa el medio: define voltajes, conectores y cables.' },
        { id: 'b', texto: 'LLC (Logical Link Control)', error: 'LLC hace control de flujo y de errores para protocolos superiores, no controla el acceso al medio.' },
        { id: 'c', texto: 'Capa 3 · Red', error: 'Red enruta paquetes entre subredes con direcciones IP; no regula el acceso a un medio compartido.' },
        { id: 'd', texto: 'MAC (Media Access Control)' },
      ],
      correcta: 'd',
    },
  ],

  comms: {
    inicio: [
      {
        de: 'jefe',
        tipo: 'mensaje',
        texto: 'Bienvenido al Laboratorio OSI. Hoy llega el escáner portátil y tendrás que decirme en qué capa falla cada paquete dañado. Habla primero con Don Rufino para ver cómo se hace.',
      },
      {
        de: 'cliente5',
        tipo: 'llamada',
        texto: 'Habla la Clínica Santa Inés. Desde esta mañana recepción no logra abrir el sistema de historias clínicas y soporte dice que los paquetes llegan dañados. ¿Pueden ubicar la capa del problema?',
      },
      {
        de: 'jefe',
        tipo: 'mensaje',
        texto: 'Abre NetWiki en tu teléfono: ahí está la ficha de cada capa OSI. Los buenos técnicos consultan sin pena.',
      },
    ],
    durante: [
      {
        de: 'mentor',
        tipo: 'mensaje',
        texto: 'No adivines. Lee qué función falló en el paquete (voltaje, trama, IP, puerto, sesión, formato o aplicación) y asócialo con su capa.',
      },
      {
        de: 'cliente5',
        tipo: 'mensaje',
        texto: 'Seguimos sin acceso en recepción y hay pacientes esperando. ¿Ya tienen una idea de la capa afectada?',
      },
    ],
    final: [
      {
        de: 'cliente5',
        tipo: 'mensaje',
        texto: 'Gracias. Con la capa identificada ya sabemos qué revisar y qué dejar en paz. Quedamos muy agradecidos.',
      },
      {
        de: 'jefe',
        tipo: 'mensaje',
        texto: 'Excelente trabajo con el escáner. Subes a Especialista de Red. Cuando estés listo, pasa por el Centro de Protocolos TCP/IP.',
      },
    ],
    consultaTecnica: {
      de: 'cliente5',
      pregunta: 'El escáner mostró tramas dañadas en el segmento local de recepción. ¿Cuál es el problema y cómo lo vas a resolver?',
      opciones: [
        {
          id: 'a',
          texto: 'Hay un problema en la red y voy a revisar todo hasta que vuelva a funcionar.',
          calidad: 'vaga',
          feedback: 'Eso no me dice nada concreto. Reformula: nómbrame la capa donde falla el paquete y qué función de esa capa vas a revisar.',
        },
        {
          id: 'b',
          texto: 'Las tramas dañadas indican una falla en la capa 2, Enlace de Datos: reviso el control de errores (LLC) y las direcciones MAC de ese segmento, y descarto las capas superiores.',
          calidad: 'excelente',
          feedback: 'Muy bien. Ubicaste la capa, entendiste que las tramas y las MAC son de Enlace y propusiste qué revisar. Eso es un diagnóstico profesional.',
        },
        {
          id: 'c',
          texto: 'Es un error de la capa 7: voy a reinstalar el navegador de recepción y con eso se arregla.',
          calidad: 'incorrecta',
          feedback: 'Las tramas pertenecen a la capa 2 (Enlace de Datos), no a Aplicación. Reinstalar un programa no corrige tramas dañadas. Revisa la ficha de Enlace y reformula.',
        },
        {
          id: 'd',
          texto: 'Es un asunto de capas. Mejor cambio el switch por si acaso, y si no sirve probamos otra cosa.',
          calidad: 'vaga',
          feedback: 'Cambiar equipos sin un diagnóstico es costoso. Reformula indicando qué capa falla (según las tramas que vio el escáner) y qué vas a verificar primero.',
        },
      ],
    },
  },

  recompensa: {
    rango: 'Especialista de Red',
    herramienta: {
      id: 'analizador-osi',
      nombre: 'Analizador de Paquetes OSI',
      descripcion: 'Escáner portátil que, para cada paquete dañado, muestra qué función falla y en cuál de las 7 capas OSI se origina.',
    },
    creditos: 300,
    reputacion: 60,
    mesa: { id: 'segundo-monitor', nombre: 'Segundo monitor' },
  },
};
