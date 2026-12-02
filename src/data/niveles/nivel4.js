/**
 * NIVEL 4 — Medios de Transmisión y Dúplex
 * Fuente: guia_fundamentos_redes.ipynb, secciones 4.1, 4.2 y 4.3.
 */
export default {
  id: 4,
  slug: 'medios-duplex',
  titulo: 'Medios de Transmisión y Dúplex',
  modulo: 'Módulo 4 — Medios de Transmisión y Modos de Dúplex',
  fuente: ['4.1', '4.2', '4.3'],
  estacion: { id: 'medios', nombre: 'Taller de Cableado y Medios', color: '#a78bfa' },

  /* ------------------------------------------------------------- NetWiki */
  wiki: [
    {
      id: 'n4-par-trenzado',
      titulo: 'Par trenzado (UTP / STP)',
      resumen: 'Hilos de cobre trenzados entre sí para cancelar interferencias electromagnéticas y diafonía.',
      puntos: [
        'UTP: Unshielded Twisted Pair (sin apantallar). STP: Shielded Twisted Pair (apantallado).',
        'Los hilos de cobre se trenzan para cancelar interferencias electromagnéticas y diafonía.',
        'Conector estándar: RJ-45.',
        'Categorías: Cat 5e, Cat 6, Cat 6a y Cat 7.',
      ],
      tabla: {
        cabeceras: ['Categoría', 'Velocidad', 'Frecuencia'],
        filas: [
          ['Cat 5e', '1 Gbps', '100 MHz'],
          ['Cat 6', '10 Gbps a corta distancia', '250 MHz'],
          ['Cat 6a', '10 Gbps', '500 MHz'],
          ['Cat 7', 'No indicada en la guía', '600 MHz'],
        ],
      },
    },
    {
      id: 'n4-coaxial',
      titulo: 'Cable coaxial',
      resumen: 'Núcleo de cobre, aislante dieléctrico, malla metálica protectora y cubierta exterior.',
      puntos: [
        'Capas: núcleo de cobre, aislante dieléctrico, malla metálica protectora y cubierta exterior.',
        'Gran inmunidad al ruido.',
        'Usos: televisión por cable (CATV) y redes Ethernet antiguas (10Base2, 10Base5).',
      ],
    },
    {
      id: 'n4-fibra',
      titulo: 'Fibra óptica',
      resumen: 'Transmite pulsos de luz en filamentos de vidrio o plástico, con núcleo y revestimiento.',
      puntos: [
        'Transmite pulsos de luz por filamentos de vidrio o plástico (núcleo y revestimiento).',
        'Nula interferencia electromagnética.',
        'Alta velocidad e inmunidad a escuchas.',
        'Apta para larga distancia.',
      ],
    },
    {
      id: 'n4-no-guiados',
      titulo: 'Medios no guiados (inalámbricos)',
      resumen: 'Radiofrecuencia, microondas, satélite, infrarrojo y láser viajan sin cable.',
      puntos: [
        'Radiofrecuencia (RF): ondas de 3 kHz a 300 GHz (Wi-Fi IEEE 802.11, Bluetooth, redes celulares 4G/5G).',
        'Microondas terrestres: 1 GHz a 30 GHz; requieren alineación directa y línea de vista entre antenas parabólicas.',
        'Microondas satelitales: enlaces con satélites geoestacionarios (GEO) o de órbita baja (LEO).',
        'Infrarrojo (IR) y láser: comunicaciones inalámbricas a corta distancia o en aire libre sin licencia.',
      ],
    },
    {
      id: 'n4-duplex',
      titulo: 'Modos de transmisión',
      resumen: 'Simplex, Half-Duplex y Full-Duplex indican en qué sentidos se puede transmitir.',
      puntos: [
        'Simplex: transmisión en un único sentido (ej. radiofrecuencia comercial).',
        'Half-Duplex (alterna): bidireccional, pero solo un sentido a la vez (ej. walkie-talkie).',
        'Full-Duplex (dúplex): transmisión y recepción simultánea en ambos sentidos (ej. telefonía, Ethernet moderna).',
      ],
      tabla: {
        cabeceras: ['Modo', 'Sentidos', 'Ejemplo'],
        filas: [
          ['Simplex', 'Un único sentido', 'Radiofrecuencia comercial'],
          ['Half-Duplex', 'Ambos sentidos, uno a la vez', 'Walkie-talkie'],
          ['Full-Duplex', 'Ambos sentidos a la vez', 'Telefonía, Ethernet moderna'],
        ],
      },
    },
  ],

  /* ------------------------------------------------------------- Mentor */
  mentor: {
    saludo:
      'Llegaste al Taller de Cableado, Técnico. Aquí se elige el medio correcto para cada enlace, se alinean antenas y se configura el modo de transmisión. Observa y luego repite.',
    demo: {
      titulo: 'Elegir el medio y configurar el enlace',
      pasos: [
        {
          titulo: 'Categorías del par trenzado',
          narracion: 'Memoriza las categorías y su frecuencia: Cat 5e, 100 MHz; Cat 6, 250; Cat 6a, 500; Cat 7, 600 MHz.',
          visual: {
            tipo: 'lista',
            filas: [
              { k: 'Cat 5e', v: '1 Gbps / 100 MHz' },
              { k: 'Cat 6', v: '10 Gbps a corta distancia / 250 MHz' },
              { k: 'Cat 6a', v: '10 Gbps / 500 MHz' },
              { k: 'Cat 7', v: '600 MHz' },
            ],
            resaltar: [],
          },
        },
        {
          titulo: 'Del cable al equipo con RJ-45',
          narracion: 'El par trenzado UTP o STP se termina con el conector estándar RJ-45 antes de conectarlo al equipo de red.',
          visual: {
            tipo: 'bloques',
            bloques: [{ t: 'Cable UTP / STP', s: 'hilos de cobre trenzados' }, { t: 'Conector RJ-45', s: 'estándar' }, { t: 'Equipo de red' }],
            resaltar: [1],
          },
        },
        {
          titulo: 'Capas del cable coaxial',
          narracion: 'Reconoce el coaxial por sus capas: núcleo de cobre, aislante dieléctrico, malla metálica protectora y cubierta exterior.',
          visual: {
            tipo: 'bloques',
            bloques: [{ t: 'Núcleo de cobre' }, { t: 'Aislante dieléctrico' }, { t: 'Malla metálica' }, { t: 'Cubierta exterior' }],
            resaltar: [0, 2],
          },
        },
        {
          titulo: 'Elige el medio según el requisito',
          narracion: 'Haz coincidir lo que pide el cliente con el medio: la fibra para larga distancia sin interferencia; microondas si hay línea de vista.',
          visual: {
            tipo: 'lista',
            filas: [
              { k: 'Larga distancia, sin interferencia electromagnética', v: 'Fibra óptica' },
              { k: 'Televisión por cable (CATV)', v: 'Cable coaxial' },
              { k: 'Antenas parabólicas con línea de vista', v: 'Microondas terrestres' },
              { k: 'Conector RJ-45', v: 'Par trenzado UTP / STP' },
            ],
            resaltar: [0],
          },
        },
        {
          titulo: 'Alinea las antenas de microondas',
          narracion: 'Las microondas terrestres necesitan alineación directa. Alinea las dos antenas parabólicas y comprueba que no haya nada que bloquee la línea de vista.',
          visual: {
            tipo: 'bloques',
            bloques: [{ t: 'Antena parabólica A' }, { t: 'Línea de vista libre' }, { t: 'Antena parabólica B' }],
            resaltar: [1],
          },
        },
        {
          titulo: 'Configura el modo dúplex',
          narracion: 'Simplex va en un solo sentido; Half-Duplex en ambos, pero uno a la vez; Full-Duplex envía y recibe a la vez.',
          visual: {
            tipo: 'bloques',
            bloques: [
              { t: 'Simplex', s: 'un solo sentido' },
              { t: 'Half-Duplex', s: 'ambos, uno a la vez' },
              { t: 'Full-Duplex', s: 'ambos a la vez' },
            ],
            resaltar: [2],
          },
        },
      ],
    },
  },

  /* -------------------------------------------------------------- Tareas */
  tareas: [
    {
      id: 'n4-t1-categorias',
      tipo: 'rango',
      titulo: 'Frecuencia de cada categoría',
      enunciado: 'Etiqueta las bobinas de par trenzado con conector RJ-45. Indica la frecuencia, en MHz, de cada categoría.',
      wiki: ['n4-par-trenzado'],
      porQue: 'La guía indica: Cat 5e 100 MHz, Cat 6 250 MHz, Cat 6a 500 MHz y Cat 7 600 MHz.',
      campos: [
        { id: 'f1', etiqueta: 'Cat 5e', unidad: 'MHz', correcto: 100, tolerancia: 0 },
        { id: 'f2', etiqueta: 'Cat 6', unidad: 'MHz', correcto: 250, tolerancia: 0 },
        { id: 'f3', etiqueta: 'Cat 6a', unidad: 'MHz', correcto: 500, tolerancia: 0 },
        { id: 'f4', etiqueta: 'Cat 7', unidad: 'MHz', correcto: 600, tolerancia: 0 },
      ],
    },
    {
      id: 'n4-t2-fibra',
      tipo: 'seleccion',
      titulo: 'Enlace de larga distancia',
      enunciado: 'Debes unir dos edificios muy lejanos con alta velocidad, sin interferencia electromagnética y con inmunidad a escuchas. ¿Qué medio eliges?',
      wiki: ['n4-fibra', 'n4-par-trenzado', 'n4-coaxial'],
      porQue: 'La fibra óptica ofrece nula interferencia electromagnética, alta velocidad, inmunidad a escuchas y larga distancia.',
      opciones: [
        {
          id: 'a',
          texto: 'Par trenzado UTP',
          error: 'El UTP trenza hilos de cobre para cancelar interferencias y diafonía, pero la guía atribuye a la fibra la nula interferencia, la inmunidad a escuchas y la larga distancia.',
        },
        {
          id: 'b',
          texto: 'Cable coaxial',
          error: 'El coaxial tiene gran inmunidad al ruido y se usa en CATV y Ethernet antiguas (10Base2, 10Base5); esas tres ventajas son propias de la fibra.',
        },
        { id: 'c', texto: 'Fibra óptica' },
        {
          id: 'd',
          texto: 'Radiofrecuencia',
          error: 'La radiofrecuencia es un medio no guiado (inalámbrico, 3 kHz a 300 GHz). Lo que se pide —sin interferencia electromagnética, inmune a escuchas— lo describe la guía para la fibra.',
        },
      ],
      correcta: 'c',
    },
    {
      id: 'n4-t3-guiados',
      tipo: 'clasificar',
      titulo: 'Guiados y no guiados',
      enunciado: 'Ordena los medios del almacén: los que viajan por un cable físico (guiados) y los inalámbricos (no guiados).',
      wiki: ['n4-par-trenzado', 'n4-coaxial', 'n4-fibra', 'n4-no-guiados'],
      porQue: 'Par trenzado, coaxial y fibra son medios guiados (físicos); radiofrecuencia, microondas, infrarrojo y láser son no guiados (inalámbricos).',
      categorias: [
        { id: 'gui', nombre: 'Medio guiado (físico)' },
        { id: 'nog', nombre: 'Medio no guiado (inalámbrico)' },
      ],
      items: [
        { id: 'i1', texto: 'Par trenzado UTP / STP con RJ-45', categoria: 'gui', porQue: 'Son hilos de cobre trenzados: un medio guiado.' },
        { id: 'i2', texto: 'Cable coaxial', categoria: 'gui', porQue: 'Es un cable físico con núcleo de cobre y malla metálica: medio guiado.' },
        { id: 'i3', texto: 'Fibra óptica', categoria: 'gui', porQue: 'Transmite luz por filamentos de vidrio o plástico: medio guiado.' },
        { id: 'i4', texto: 'Radiofrecuencia (Wi-Fi 802.11, Bluetooth, celular 4G/5G)', categoria: 'nog', porQue: 'La radiofrecuencia es un medio inalámbrico (3 kHz a 300 GHz).' },
        { id: 'i5', texto: 'Microondas terrestres entre antenas parabólicas', categoria: 'nog', porQue: 'Son ondas de 1 GHz a 30 GHz sin cable: medio no guiado.' },
        { id: 'i6', texto: 'Microondas satelitales (GEO o LEO)', categoria: 'nog', porQue: 'Enlaces con satélites: medio no guiado.' },
        { id: 'i7', texto: 'Infrarrojo y láser en aire libre', categoria: 'nog', porQue: 'Comunicaciones inalámbricas a corta distancia o al aire libre: no guiados.' },
      ],
    },
    {
      id: 'n4-t4-duplex',
      tipo: 'clasificar',
      titulo: 'Configura el modo de transmisión',
      enunciado: 'Asigna a cada ejemplo del taller su modo de transmisión: Simplex, Half-Duplex o Full-Duplex.',
      wiki: ['n4-duplex'],
      porQue: 'Simplex: un único sentido. Half-Duplex: ambos sentidos pero uno a la vez. Full-Duplex: transmisión y recepción simultáneas.',
      categorias: [
        { id: 'sim', nombre: 'Simplex' },
        { id: 'hal', nombre: 'Half-Duplex' },
        { id: 'ful', nombre: 'Full-Duplex' },
      ],
      items: [
        { id: 'i1', texto: 'Radiofrecuencia comercial', categoria: 'sim', porQue: 'La radiofrecuencia comercial transmite en un único sentido: Simplex.' },
        { id: 'i2', texto: 'Walkie-talkie', categoria: 'hal', porQue: 'Bidireccional, pero solo un sentido a la vez: Half-Duplex.' },
        { id: 'i3', texto: 'Telefonía', categoria: 'ful', porQue: 'Se transmite y recibe a la vez en ambos sentidos: Full-Duplex.' },
        { id: 'i4', texto: 'Ethernet moderna', categoria: 'ful', porQue: 'Ethernet moderna es Full-Duplex: transmisión y recepción simultáneas.' },
        { id: 'i5', texto: 'Un canal que solo va del emisor hacia el receptor', categoria: 'sim', porQue: 'Transmisión en un único sentido: Simplex.' },
        { id: 'i6', texto: 'Dos personas hablan por turnos: mientras una transmite, la otra solo escucha', categoria: 'hal', porQue: 'Ambos sentidos, pero solo uno a la vez: Half-Duplex.' },
      ],
    },
    {
      id: 'n4-t5-microondas',
      tipo: 'seleccion',
      titulo: 'Alinea las antenas',
      enunciado: 'Radio Voz del Lago instalará antenas parabólicas de microondas terrestres entre su estudio y su torre. ¿Qué requisito debes asegurar?',
      wiki: ['n4-no-guiados'],
      porQue: 'Las microondas terrestres (1 GHz a 30 GHz) requieren alineación directa y línea de vista entre antenas parabólicas.',
      opciones: [
        {
          id: 'a',
          texto: 'Alineación directa y línea de vista entre las antenas.',
        },
        {
          id: 'b',
          texto: 'Conectar las antenas con cable coaxial.',
          error: 'Las microondas terrestres son un medio no guiado: la comunicación viaja por el aire y exige alineación directa y línea de vista, no un cable entre antenas.',
        },
        {
          id: 'c',
          texto: 'Apuntarlas a un satélite geoestacionario.',
          error: 'Eso son microondas satelitales (GEO o LEO). En el enlace terrestre las antenas parabólicas se alinean entre sí con línea de vista.',
        },
        {
          id: 'd',
          texto: 'No importa la alineación: atraviesan cualquier obstáculo.',
          error: 'Al contrario: las microondas terrestres requieren alineación directa y línea de vista entre las antenas parabólicas.',
        },
      ],
      correcta: 'a',
    },
    {
      id: 'n4-t6-coaxial',
      tipo: 'seleccion',
      titulo: 'Identifica el cable',
      enunciado: 'En la bobina más vieja del taller encuentras un cable con núcleo de cobre, aislante dieléctrico, malla metálica protectora y cubierta exterior. ¿Qué cable es?',
      wiki: ['n4-coaxial', 'n4-fibra', 'n4-par-trenzado'],
      porQue: 'El cable coaxial tiene núcleo de cobre, aislante dieléctrico, malla metálica protectora y cubierta exterior; se usa en CATV y en Ethernet antiguas.',
      opciones: [
        {
          id: 'a',
          texto: 'Fibra óptica',
          error: 'La fibra transmite pulsos de luz en filamentos de vidrio o plástico, con núcleo y revestimiento; no tiene núcleo de cobre ni malla metálica.',
        },
        {
          id: 'b',
          texto: 'Par trenzado UTP',
          error: 'El UTP son hilos de cobre trenzados entre sí, sin aislante dieléctrico ni malla metálica como las que describes.',
        },
        { id: 'c', texto: 'Cable coaxial' },
      ],
      correcta: 'c',
    },
  ],

  /* --------------------------------------------------------------- Comms */
  comms: {
    inicio: [
      {
        de: 'jefe',
        tipo: 'mensaje',
        texto: 'Técnico, Radio Voz del Lago necesita enlazar su estudio con la torre y revisar su cableado. Entra al Taller de Cableado y Medios. Repasa en NetWiki los medios guiados, los no guiados y los modos de dúplex.',
      },
      {
        de: 'cliente4',
        tipo: 'llamada',
        texto: 'Buenas, Radio Voz del Lago. Tenemos que enviar nuestra programación del estudio a la torre, que está lejos y sin canalización para cable. La emisión va solo en un sentido.',
      },
      {
        de: 'mentor',
        tipo: 'mensaje',
        texto: 'Ven al taller. Te muestro cómo elegir el medio, alinear las antenas y configurar el modo de transmisión.',
      },
    ],
    durante: [
      {
        de: 'jefe',
        tipo: 'mensaje',
        texto: 'Cuéntame tu plan para Radio Voz del Lago: ¿cuál es el problema y cómo lo vas a resolver? Sé claro y técnico.',
      },
      {
        de: 'cliente4',
        tipo: 'llamada',
        texto: 'Soy de la radio. En la sala de control tenemos una bobina de cable viejo con malla metálica. ¿La podemos seguir usando? Me dicen que es coaxial.',
      },
    ],
    final: [
      {
        de: 'cliente4',
        tipo: 'mensaje',
        texto: 'El enlace con la torre ya funciona y la emisión sale perfecta. ¡Gracias por la ayuda, Técnico!',
      },
      {
        de: 'jefe',
        tipo: 'mensaje',
        texto: 'Excelente. Eres Técnico de Campo. Te entrego el Certificador de Fibra y un soporte de bobinas para tu mesa. Siguiente: diagnóstico por capas.',
      },
    ],
    consultaTecnica: {
      de: 'jefe',
      pregunta: '¿Cuál es el problema de Radio Voz del Lago y cómo lo vas a resolver?',
      opciones: [
        {
          id: 'a',
          calidad: 'vaga',
          texto: 'La torre está lejos. Veré qué cable o antena se puede usar.',
          feedback: 'Demasiado general. Nombra el medio, su requisito de instalación y el modo de transmisión. Repasa NetWiki y reformula.',
        },
        {
          id: 'b',
          calidad: 'excelente',
          texto:
            'No hay canalización para cable, así que usaré microondas terrestres (1–30 GHz) con antenas parabólicas alineadas y línea de vista libre. Como la emisión va en un solo sentido, configuro Simplex.',
          feedback: 'Muy bien: medio no guiado correcto, su requisito de alineación con línea de vista y el modo adecuado. Sumas bonificación de reputación.',
        },
        {
          id: 'c',
          calidad: 'incorrecta',
          texto: 'Pondré par trenzado UTP hasta la torre y configuro Full-Duplex porque la radio transmite y recibe a la vez.',
          feedback:
            'No es correcto. No hay canalización para cable y la emisión comercial es Simplex, un único sentido. Para ese tramo conviene un medio no guiado. Reformula.',
        },
        {
          id: 'd',
          calidad: 'vaga',
          texto: 'Usaré una antena y la apunto hacia la torre. Si no funciona, la muevo.',
          feedback: 'Falta precisión: ¿qué tipo de antena y qué condición necesita? ¿Y qué modo de transmisión usarás? Reformula con esos datos.',
        },
      ],
    },
  },

  /* ---------------------------------------------------------- Recompensa */
  recompensa: {
    rango: 'Técnico de Campo',
    herramienta: {
      id: 'certificador-fibra',
      nombre: 'Certificador de Fibra',
      descripcion: 'Comprueba los enlaces de fibra óptica y los certifica; el LED se pone verde cuando el pulso de luz llega bien.',
    },
    creditos: 250,
    reputacion: 55,
    mesa: { id: 'bobinas', nombre: 'Soporte de bobinas de cable' },
  },
};
