/**
 * NIVEL 2 — Alcance y Dispositivos de Interconexión
 * Fuente: guia_fundamentos_redes.ipynb, secciones 2.1, 2.2 y 2.3.
 */
export default {
  id: 2,
  slug: 'alcance-dispositivos',
  titulo: 'Alcance y Dispositivos de Interconexión',
  modulo: 'Módulo 2 — Clasificación de Redes y Dispositivos de Interconexión',
  fuente: ['2.1', '2.2', '2.3'],
  estacion: { id: 'interconexion', nombre: 'Muelle de Interconexión', color: '#fbbf24' },

  /* ------------------------------------------------------------- NetWiki */
  wiki: [
    {
      id: 'n2-alcance',
      titulo: 'Redes por alcance geográfico',
      resumen: 'PAN, LAN, MAN, WAN e Internet se distinguen por la distancia que cubren.',
      puntos: [
        'PAN (Personal Area Network): cobertura personal a muy corta distancia, p. ej. Bluetooth.',
        'LAN (Local Area Network): aula, oficina o edificio; alta velocidad (100 Mbps a 10 Gbps) y baja latencia.',
        'MAN (Metropolitan Area Network): ciudad o campus (de unos km a decenas de km); une múltiples LANs con fibra óptica o enlaces dedicados.',
        'WAN (Wide Area Network): cobertura nacional o mundial (países, continentes); une subredes y routers.',
        'Internet: red global de redes interconectadas mediante gateways y routers con protocolo TCP/IP.',
      ],
      tabla: {
        cabeceras: ['Red', 'Cobertura', 'Ejemplo o enlace'],
        filas: [
          ['PAN', 'Muy corta distancia, personal', 'Bluetooth'],
          ['LAN', 'Aula, oficina o edificio', '100 Mbps a 10 Gbps, baja latencia'],
          ['MAN', 'Ciudad o campus', 'Une LANs con fibra óptica o enlaces dedicados'],
          ['WAN', 'Países y continentes', 'Une subredes y routers'],
          ['Internet', 'Global', 'Gateways y routers con TCP/IP'],
        ],
      },
    },
    {
      id: 'n2-tecnologia',
      titulo: 'Broadcast vs punto a punto',
      resumen: 'Por tecnología de transmisión, las redes comparten un único canal o usan conexiones entre pares.',
      puntos: [
        'Redes broadcast: comparten un único canal de comunicación entre todas las máquinas (p. ej. LANs en bus o Wi-Fi).',
        'Redes punto a punto: múltiples conexiones individuales entre pares de máquinas.',
        'Las redes punto a punto requieren algoritmos de enrutamiento (routing).',
      ],
    },
    {
      id: 'n2-dispositivos',
      titulo: 'Dispositivos de interconexión',
      resumen: 'Cada dispositivo trabaja en una capa OSI y resuelve un problema distinto.',
      puntos: [
        'Repetidor y Hub trabajan en la capa 1 (Física).',
        'Bridge y Switch trabajan en la capa 2 (Enlace) y usan direcciones MAC.',
        'Router trabaja en la capa 3 (Red) y usa direcciones IP.',
        'Gateway trabaja en capas superiores y traduce protocolos.',
      ],
      tabla: {
        cabeceras: ['Dispositivo', 'Capa OSI', 'Función principal'],
        filas: [
          ['Repetidor', 'Capa 1 (Física)', 'Amplifica y regenera la señal para extender el alcance físico.'],
          ['Hub (Concentrador)', 'Capa 1 (Física)', 'Reenvía todo el tráfico recibido a todos sus puertos (dominio de colisión único).'],
          ['Bridge (Puente)', 'Capa 2 (Enlace)', 'Conecta dos segmentos de red, filtra tráfico por dirección MAC aprendida.'],
          ['Switch (Conmutador)', 'Capa 2 (Enlace)', 'Reenvía tramas directo al puerto del destino según tabla MAC, dividiendo dominios de colisión.'],
          ['Router (Enrutador)', 'Capa 3 (Red)', 'Conecta redes diferentes y determina la mejor ruta de paquetes mediante direcciones IP.'],
          ['Gateway (Pasarela)', 'Capas superiores', 'Traduce protocolos entre sistemas con formatos de datos heterogéneos.'],
        ],
      },
    },
    {
      id: 'n2-eleccion',
      titulo: 'Cómo elegir el dispositivo',
      resumen: 'Pregúntate qué debe hacer el equipo: regenerar, repartir, filtrar por MAC, enrutar por IP o traducir.',
      puntos: [
        'Señal débil o alcance corto: Repetidor.',
        'Repartir todo a todos los puertos: Hub.',
        'Filtrar o dirigir tramas por dirección MAC: Bridge o Switch.',
        'Conectar redes diferentes y elegir la mejor ruta con direcciones IP: Router.',
        'Formatos o protocolos distintos entre sistemas: Gateway.',
      ],
    },
  ],

  /* ------------------------------------------------------------- Mentor */
  mentor: {
    saludo:
      'Buen día, Técnico. Hoy aprendes a leer el problema del cliente y a instalar en el rack el dispositivo correcto. Mira cómo lo hago y luego lo repites.',
    demo: {
      titulo: 'Del problema del cliente al dispositivo del rack',
      pasos: [
        {
          titulo: 'Mide el alcance',
          narracion: 'Primero clasifica la red por su cobertura: personal, local, ciudad o país. Eso te dice qué tan grande es el trabajo.',
          visual: {
            tipo: 'lista',
            filas: [
              { k: 'PAN', v: 'Muy corta distancia, personal' },
              { k: 'LAN', v: 'Aula, oficina o edificio' },
              { k: 'MAN', v: 'Ciudad o campus' },
              { k: 'WAN', v: 'Cobertura nacional o mundial' },
            ],
            resaltar: [],
          },
        },
        {
          titulo: 'De la más pequeña a la más grande',
          narracion: 'Las redes crecen en este orden. Internet une todo con gateways y routers usando el protocolo TCP/IP.',
          visual: {
            tipo: 'bloques',
            bloques: [{ t: 'PAN' }, { t: 'LAN' }, { t: 'MAN' }, { t: 'WAN' }, { t: 'Internet' }],
            resaltar: [1],
          },
        },
        {
          titulo: 'Relaciona dispositivo y capa',
          narracion: 'Repetidor y Hub viven en la capa 1; Bridge y Switch en la 2; el Router en la 3; el Gateway en las capas superiores.',
          visual: {
            tipo: 'lista',
            filas: [
              { k: 'Repetidor / Hub', v: 'Capa 1 (Física)' },
              { k: 'Bridge / Switch', v: 'Capa 2 (Enlace)' },
              { k: 'Router', v: 'Capa 3 (Red)' },
              { k: 'Gateway', v: 'Capas superiores' },
            ],
            resaltar: [2],
          },
        },
        {
          titulo: 'Caso: unir dos redes',
          narracion: 'El cliente debe conectar dos redes diferentes y elegir la mejor ruta. Eso exige direcciones IP: instalo un Router.',
          visual: {
            tipo: 'bloques',
            bloques: [
              { t: 'Problema', s: 'Conectar dos redes diferentes' },
              { t: 'Capa 3', s: 'Direcciones IP' },
              { t: 'Router', s: 'Mejor ruta de paquetes' },
            ],
            resaltar: [2],
          },
        },
        {
          titulo: 'Hub contra Switch',
          narracion: 'Un Hub repite todo a todos los puertos. Un Switch consulta su tabla MAC y envía la trama solo al puerto del destino.',
          visual: {
            tipo: 'lista',
            filas: [
              { k: 'Hub', v: 'Reenvía a todos los puertos (dominio de colisión único)' },
              { k: 'Switch', v: 'Reenvía al puerto del destino según tabla MAC' },
            ],
            resaltar: [1],
          },
        },
      ],
    },
  },

  /* -------------------------------------------------------------- Tareas */
  tareas: [
    {
      id: 'n2-t1-alcance',
      tipo: 'clasificar',
      titulo: 'Clasifica los pedidos por alcance',
      enunciado: 'Llegan seis pedidos al Muelle de Interconexión. Arrastra cada uno al tipo de red que le corresponde por su alcance geográfico.',
      wiki: ['n2-alcance'],
      porQue: 'PAN es cobertura personal; LAN cubre un aula, oficina o edificio; MAN una ciudad o campus; WAN un país o el mundo uniendo subredes y routers.',
      categorias: [
        { id: 'pan', nombre: 'PAN' },
        { id: 'lan', nombre: 'LAN' },
        { id: 'man', nombre: 'MAN' },
        { id: 'wan', nombre: 'WAN' },
      ],
      items: [
        {
          id: 'i1',
          texto: 'Audífonos Bluetooth enlazados al celular de un técnico.',
          categoria: 'pan',
          porQue: 'Es una red de cobertura personal a muy corta distancia, como Bluetooth.',
        },
        {
          id: 'i2',
          texto: 'La red del aula de cómputo del Colegio San Mateo, con alta velocidad y baja latencia.',
          categoria: 'lan',
          porQue: 'Un aula es el alcance de una LAN: alta velocidad y baja latencia.',
        },
        {
          id: 'i3',
          texto: 'Una red que une varias LANs de una ciudad mediante fibra óptica.',
          categoria: 'man',
          porQue: 'Une múltiples LANs a escala de ciudad con fibra óptica o enlaces dedicados: es una MAN.',
        },
        {
          id: 'i4',
          texto: 'Una red que une subredes de varios países mediante routers.',
          categoria: 'wan',
          porQue: 'La cobertura nacional o mundial que une subredes y routers es una WAN.',
        },
        {
          id: 'i5',
          texto: 'La red de oficina de un solo edificio con hasta 10 Gbps.',
          categoria: 'lan',
          porQue: 'Una oficina o edificio, con velocidades entre 100 Mbps y 10 Gbps, es una LAN.',
        },
        {
          id: 'i6',
          texto: 'Enlaces dedicados que conectan los edificios de un campus universitario.',
          categoria: 'man',
          porQue: 'Cobertura de campus o ciudad con enlaces dedicados: MAN.',
        },
      ],
    },
    {
      id: 'n2-t2-dispositivos',
      tipo: 'clasificar',
      titulo: 'Instala el dispositivo correcto en el rack',
      enunciado: 'Cada pedido de cliente necesita un dispositivo distinto. Arrastra cada problema al equipo de interconexión que lo resuelve.',
      wiki: ['n2-dispositivos', 'n2-eleccion'],
      porQue: 'Repetidor y Hub: capa 1. Bridge y Switch: capa 2 con direcciones MAC. Router: capa 3 con direcciones IP. Gateway: traduce protocolos en capas superiores.',
      categorias: [
        { id: 'rep', nombre: 'Repetidor' },
        { id: 'hub', nombre: 'Hub' },
        { id: 'bri', nombre: 'Bridge' },
        { id: 'swi', nombre: 'Switch' },
        { id: 'rou', nombre: 'Router' },
        { id: 'gat', nombre: 'Gateway' },
      ],
      items: [
        {
          id: 'i1',
          texto: 'La señal llega débil al anexo: hay que amplificarla y regenerarla para extender el alcance físico.',
          categoria: 'rep',
          porQue: 'El Repetidor amplifica y regenera la señal para extender el alcance (capa 1).',
        },
        {
          id: 'i2',
          texto: 'Se necesita un concentrador que reenvíe todo lo que recibe a todos sus puertos.',
          categoria: 'hub',
          porQue: 'El Hub reenvía todo el tráfico a todos sus puertos, con un dominio de colisión único (capa 1).',
        },
        {
          id: 'i3',
          texto: 'Hay que unir dos segmentos de red y filtrar el tráfico según las direcciones MAC aprendidas.',
          categoria: 'bri',
          porQue: 'El Bridge conecta dos segmentos y filtra por dirección MAC aprendida (capa 2).',
        },
        {
          id: 'i4',
          texto: 'Cada trama debe ir directo al puerto del destino según una tabla MAC, dividiendo los dominios de colisión.',
          categoria: 'swi',
          porQue: 'El Switch reenvía tramas directo al puerto del destino según su tabla MAC (capa 2).',
        },
        {
          id: 'i5',
          texto: 'Dos redes diferentes deben conectarse y los paquetes necesitan la mejor ruta según su dirección IP.',
          categoria: 'rou',
          porQue: 'El Router conecta redes diferentes y decide la mejor ruta con direcciones IP (capa 3).',
        },
        {
          id: 'i6',
          texto: 'Un sistema antiguo y uno moderno usan formatos de datos distintos: hay que traducir los protocolos entre ellos.',
          categoria: 'gat',
          porQue: 'El Gateway traduce protocolos entre sistemas con formatos de datos heterogéneos.',
        },
      ],
    },
    {
      id: 'n2-t3-router',
      tipo: 'seleccion',
      titulo: 'Unir dos redes del colegio',
      enunciado: 'El Colegio San Mateo quiere conectar la red de administración con la del aula de cómputo, que son redes diferentes, y que los paquetes elijan la mejor ruta. ¿Qué instalas?',
      wiki: ['n2-dispositivos'],
      porQue: 'El Router (capa 3) conecta redes diferentes y determina la mejor ruta de paquetes mediante direcciones IP.',
      opciones: [
        {
          id: 'a',
          texto: 'Hub',
          error: 'Conectaste un Hub donde iba un Router: el hub solo reenvía todo a todos sus puertos (capa 1) y no conecta redes diferentes ni elige rutas.',
        },
        {
          id: 'b',
          texto: 'Repetidor',
          error: 'El repetidor solo amplifica y regenera la señal (capa 1); no conecta redes distintas ni decide rutas.',
        },
        {
          id: 'c',
          texto: 'Router',
        },
        {
          id: 'd',
          texto: 'Switch',
          error: 'El switch trabaja en la capa 2 con direcciones MAC; no determina la mejor ruta entre redes diferentes con direcciones IP.',
        },
      ],
      correcta: 'c',
    },
    {
      id: 'n2-t4-broadcast',
      tipo: 'seleccion',
      titulo: 'Tecnología de transmisión',
      enunciado: 'Todas las máquinas de la sala comparten un único canal de comunicación, como en una LAN en bus o en el Wi-Fi. ¿Qué tipo de red es?',
      wiki: ['n2-tecnologia'],
      porQue: 'Las redes broadcast comparten un único canal entre todas las máquinas; las punto a punto usan conexiones individuales entre pares y requieren routing.',
      opciones: [
        { id: 'a', texto: 'Red broadcast' },
        {
          id: 'b',
          texto: 'Red punto a punto',
          error: 'Las redes punto a punto tienen múltiples conexiones individuales entre pares de máquinas y requieren algoritmos de enrutamiento; aquí el canal es compartido.',
        },
        {
          id: 'c',
          texto: 'PAN',
          error: 'PAN clasifica por alcance (cobertura personal), no por tecnología de transmisión. Compartir un único canal es una red broadcast.',
        },
      ],
      correcta: 'a',
    },
    {
      id: 'n2-t5-internet',
      tipo: 'seleccion',
      titulo: 'Qué es Internet',
      enunciado: 'El director del colegio pregunta qué es exactamente Internet. Elige la respuesta correcta según el manual.',
      wiki: ['n2-alcance'],
      porQue: 'Internet es la red global de redes interconectadas mediante gateways y routers con protocolo TCP/IP.',
      opciones: [
        {
          id: 'a',
          texto: 'Una LAN muy grande de una sola oficina.',
          error: 'Una LAN cubre un aula, oficina o edificio. Internet es una red global de redes interconectadas.',
        },
        { id: 'b', texto: 'La red global de redes interconectadas mediante gateways y routers con protocolo TCP/IP.' },
        {
          id: 'c',
          texto: 'Un switch con muchos puertos.',
          error: 'Un switch es un dispositivo de capa 2. Internet es la red global de redes interconectadas con gateways y routers.',
        },
      ],
      correcta: 'b',
    },
    {
      id: 'n2-t6-switch',
      tipo: 'seleccion',
      titulo: 'Tramas directas al destino',
      enunciado: 'En el rack quieres dividir los dominios de colisión y que cada trama llegue solo al puerto del destino, según una tabla MAC. ¿Qué dispositivo eliges?',
      wiki: ['n2-dispositivos', 'n2-eleccion'],
      porQue: 'El Switch (capa 2) reenvía tramas directo al puerto del destino según su tabla MAC, dividiendo dominios de colisión; el Hub reenvía a todos los puertos.',
      opciones: [
        {
          id: 'a',
          texto: 'Hub',
          error: 'El hub reenvía todo el tráfico a todos sus puertos y mantiene un dominio de colisión único; no usa tabla MAC.',
        },
        { id: 'b', texto: 'Switch' },
        {
          id: 'c',
          texto: 'Gateway',
          error: 'El gateway traduce protocolos entre sistemas con formatos de datos distintos; no reenvía tramas según una tabla MAC.',
        },
      ],
      correcta: 'b',
    },
  ],

  /* --------------------------------------------------------------- Comms */
  comms: {
    inicio: [
      {
        de: 'jefe',
        tipo: 'mensaje',
        texto: 'Técnico, nuevo encargo desde el Muelle de Interconexión: el Colegio San Mateo tiene dos redes separadas y necesita conectarlas. Revisa la ficha de dispositivos en NetWiki antes de actuar.',
      },
      {
        de: 'cliente2',
        tipo: 'llamada',
        texto: 'Habla el Colegio San Mateo. Tenemos la red de administración y la del aula de cómputo, son redes distintas. Queremos que se comuniquen y que los datos tomen la mejor ruta.',
      },
      {
        de: 'mentor',
        tipo: 'mensaje',
        texto: 'Ven al muelle. Te enseño cómo decidir qué dispositivo va en el rack según el problema. Cada equipo tiene su capa y su trabajo.',
      },
    ],
    durante: [
      {
        de: 'cliente2',
        tipo: 'mensaje',
        texto: 'Nos dijeron que un Hub podría servir para unir las redes. ¿Es cierto? Cuéntame qué piensas instalar y por qué.',
      },
    ],
    final: [
      {
        de: 'cliente2',
        tipo: 'mensaje',
        texto: 'Las dos redes del colegio ya se comunican. Los directivos están contentos con la instalación. ¡Gracias!',
      },
      {
        de: 'jefe',
        tipo: 'mensaje',
        texto: 'Muy bien: eres Técnico Nivel 1. Recibes el Probador de Cable LAN y una lámpara articulada para tu mesa de trabajo.',
      },
    ],
    consultaTecnica: {
      de: 'cliente2',
      pregunta: '¿Cuál es el problema de nuestras redes y cómo lo vas a resolver?',
      opciones: [
        {
          id: 'a',
          calidad: 'excelente',
          texto:
            'Son dos redes diferentes y necesitan la mejor ruta para los paquetes. Instalaré un Router: trabaja en la capa 3 con direcciones IP. Un Hub solo repetiría todo a todos los puertos.',
          feedback: 'Perfecto: identificaste la necesidad, la capa y por qué el Hub no sirve. Me da confianza. Sumas bonificación de reputación.',
        },
        {
          id: 'b',
          calidad: 'incorrecta',
          texto: 'Pondré un Hub: reenvía todo a todos los puertos y así las dos redes quedan unidas.',
          feedback:
            'Eso no es correcto. El Hub trabaja en la capa 1, repite todo a todos sus puertos y no conecta redes diferentes ni elige rutas. Reformula con el dispositivo que determina la mejor ruta por IP.',
        },
        {
          id: 'c',
          calidad: 'vaga',
          texto: 'Hay que conectar las redes con algún equipo de red. Lo reviso y elijo uno.',
          feedback: 'Demasiado general. Dime qué dispositivo, en qué capa trabaja y qué hace. Revisa la tabla de dispositivos en NetWiki y reformula.',
        },
        {
          id: 'd',
          calidad: 'vaga',
          texto: 'Hace falta algo que mande los datos de un lado a otro. Seguro un switch o un repetidor, lo pruebo.',
          feedback: 'No me basta con probar. Un repetidor solo regenera la señal y un switch usa direcciones MAC. Necesito un equipo que una redes diferentes con IP. Reformula.',
        },
      ],
    },
  },

  /* ---------------------------------------------------------- Recompensa */
  recompensa: {
    rango: 'Técnico Nivel 1',
    herramienta: {
      id: 'probador-lan',
      nombre: 'Probador de Cable LAN',
      descripcion: 'Verifica las conexiones de los equipos del rack: los LEDs pasan de rojo a verde cuando el enlace está bien conectado.',
    },
    creditos: 150,
    reputacion: 45,
    mesa: { id: 'lampara', nombre: 'Lámpara articulada' },
  },
};
