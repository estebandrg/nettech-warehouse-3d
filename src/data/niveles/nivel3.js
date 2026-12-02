/**
 * NIVEL 3 — Topologías de Red
 * Fuente: guia_fundamentos_redes.ipynb, sección 3.
 */
export default {
  id: 3,
  slug: 'topologias-red',
  titulo: 'Topologías de Red',
  modulo: 'Módulo 3 — Topologías de Red',
  fuente: ['3'],
  estacion: { id: 'topologias', nombre: 'Sala de Topologías', color: '#34d399' },

  /* ------------------------------------------------------------- NetWiki */
  wiki: [
    {
      id: 'n3-concepto-bus',
      titulo: 'Topología y Bus',
      resumen: 'La topología define la estructura física o lógica en que los nodos se organizan y conectan.',
      puntos: [
        'Topología de red: estructura física o lógica en la que los nodos están organizados y conectados.',
        'Bus: un único cable troncal (backbone) compartido por todos los dispositivos.',
        'Ventajas del Bus: simple y económica de instalar en redes pequeñas.',
        'Desventajas del Bus: un fallo en el cable troncal cae toda la red; alto tráfico provoca colisiones.',
      ],
    },
    {
      id: 'n3-estrella',
      titulo: 'Topología en Estrella',
      resumen: 'Los nodos se conectan directamente a un equipo central (switch o hub).',
      puntos: [
        'Todos los nodos se conectan directamente a un equipo central (switch / hub).',
        'Ventajas: fácil diagnóstico; la caída de un nodo no afecta a los demás.',
        'Desventajas: si falla el nodo central, se interrumpe toda la red; requiere más cableado.',
      ],
    },
    {
      id: 'n3-anillo',
      titulo: 'Topología en Anillo y Token Ring',
      resumen: 'Los nodos forman un circuito cerrado y la información circula en un solo sentido.',
      puntos: [
        'Los nodos se conectan formando un circuito cerrado.',
        'La información circula unidireccionalmente.',
        'Emplea transmisión determinista como Token Ring: paso de testigo, IEEE 802.5.',
        'Desventaja: un fallo en un nodo interrumpe el anillo, a menos que se use doble anillo.',
      ],
    },
    {
      id: 'n3-malla',
      titulo: 'Topología en Malla',
      resumen: 'Cada dispositivo tiene conexiones directas con uno o más nodos.',
      puntos: [
        'Puede ser malla parcial o totalmente conexa.',
        'Ventajas: alta tolerancia a fallos y redundancia.',
        'Desventajas: elevado costo de cableado y puertos.',
      ],
    },
    {
      id: 'n3-arbol-hibrida',
      titulo: 'Árbol e Híbrida',
      resumen: 'El árbol es jerárquico sin ciclos; la híbrida combina dos o más topologías.',
      puntos: [
        'Árbol: jerárquica con una raíz o cabezal (headend) y ramificaciones sin ciclos.',
        'Híbrida / Mixta: combinación de dos o más topologías.',
        'Ejemplo de híbrida: Estrella en departamentos conectadas por una Malla o Bus troncal.',
      ],
      tabla: {
        cabeceras: ['Topología', 'Rasgo principal', 'Punto débil o costo'],
        filas: [
          ['Bus', 'Un cable troncal compartido', 'Si cae el troncal, cae toda la red'],
          ['Estrella', 'Un equipo central', 'Si cae el nodo central, cae toda la red'],
          ['Anillo', 'Circuito cerrado, un solo sentido', 'Un nodo caído interrumpe el anillo (salvo doble anillo)'],
          ['Malla', 'Conexiones directas y redundancia', 'Costo elevado de cableado y puertos'],
          ['Árbol', 'Raíz o cabezal con ramificaciones sin ciclos', 'Es jerárquica: depende de su estructura'],
          ['Híbrida', 'Combina dos o más topologías', 'Depende de las topologías combinadas'],
        ],
      },
    },
  ],

  /* ------------------------------------------------------------- Mentor */
  mentor: {
    saludo:
      'Bien, Técnico. Hoy cableamos estaciones de trabajo siguiendo distintas topologías y simulamos fallos para ver qué pasa. Observa la demostración y luego hazlo tú.',
    demo: {
      titulo: 'Cablear estaciones y simular fallos',
      pasos: [
        {
          titulo: 'Bus: un solo troncal',
          narracion: 'Todas las estaciones se cuelgan de un único cable troncal. Es simple y económico, pero si el troncal cae, cae toda la red.',
          visual: {
            tipo: 'bloques',
            bloques: [{ t: 'Estación A' }, { t: 'Cable troncal', s: 'backbone' }, { t: 'Estación B' }, { t: 'Estación C' }],
            resaltar: [1],
          },
        },
        {
          titulo: 'Estrella: todo al centro',
          narracion: 'Cada estación va directo al equipo central. Si cae una estación, las demás siguen; si cae el nodo central, se interrumpe toda la red.',
          visual: {
            tipo: 'bloques',
            bloques: [{ t: 'Estación A' }, { t: 'Switch central', s: 'nodo central' }, { t: 'Estación B' }],
            resaltar: [1],
          },
        },
        {
          titulo: 'Anillo: circuito cerrado',
          narracion: 'La información circula en un solo sentido. En Token Ring (IEEE 802.5) pasa un testigo; un nodo caído rompe el anillo, salvo con doble anillo.',
          visual: {
            tipo: 'bloques',
            bloques: [{ t: 'Nodo A' }, { t: 'Nodo B' }, { t: 'Nodo C' }, { t: 'Vuelve a Nodo A', s: 'circuito cerrado' }],
            resaltar: [3],
          },
        },
        {
          titulo: 'Simula las caídas',
          narracion: 'Antes de entregar, prueba qué pasa al caer un elemento. Compara los efectos y memorízalos.',
          visual: {
            tipo: 'lista',
            filas: [
              { k: 'Bus: cae el cable troncal', v: 'Cae toda la red' },
              { k: 'Estrella: cae un nodo', v: 'Los demás siguen funcionando' },
              { k: 'Estrella: cae el nodo central', v: 'Se interrumpe toda la red' },
              { k: 'Anillo: cae un nodo', v: 'Se interrumpe el anillo (salvo doble anillo)' },
              { k: 'Malla', v: 'Alta tolerancia a fallos por redundancia' },
            ],
            resaltar: [4],
          },
        },
        {
          titulo: 'Híbrida: combina topologías',
          narracion: 'Para un edificio grande se combinan: una estrella por departamento unidas por un bus troncal o por una malla.',
          visual: {
            tipo: 'bloques',
            bloques: [{ t: 'Estrella en Departamento A' }, { t: 'Bus troncal' }, { t: 'Estrella en Departamento B' }],
            resaltar: [1],
          },
        },
      ],
    },
  },

  /* -------------------------------------------------------------- Tareas */
  tareas: [
    {
      id: 'n3-t1-topologias',
      tipo: 'clasificar',
      titulo: 'Reconoce la topología',
      enunciado: 'Revisa los planos que llegaron a la Sala de Topologías. Arrastra cada descripción a la topología que le corresponde.',
      wiki: ['n3-concepto-bus', 'n3-estrella', 'n3-anillo', 'n3-malla', 'n3-arbol-hibrida'],
      porQue: 'Cada topología se define por su estructura: troncal compartido (Bus), equipo central (Estrella), circuito cerrado (Anillo), conexiones redundantes (Malla), jerarquía (Árbol) o combinación (Híbrida).',
      categorias: [
        { id: 'bus', nombre: 'Bus' },
        { id: 'est', nombre: 'Estrella' },
        { id: 'ani', nombre: 'Anillo' },
        { id: 'mal', nombre: 'Malla' },
        { id: 'arb', nombre: 'Árbol' },
        { id: 'hib', nombre: 'Híbrida' },
      ],
      items: [
        {
          id: 'i1',
          texto: 'Un único cable troncal (backbone) compartido por todos los dispositivos.',
          categoria: 'bus',
          porQue: 'Un único cable troncal compartido es la topología en Bus.',
        },
        {
          id: 'i2',
          texto: 'Todos los nodos se conectan directamente a un switch central.',
          categoria: 'est',
          porQue: 'Los nodos conectados directamente a un equipo central forman una Estrella.',
        },
        {
          id: 'i3',
          texto: 'Circuito cerrado donde la información circula en un solo sentido, con paso de testigo.',
          categoria: 'ani',
          porQue: 'Circuito cerrado, unidireccional y con Token Ring (paso de testigo): Anillo.',
        },
        {
          id: 'i4',
          texto: 'Cada dispositivo tiene conexiones directas con uno o más nodos, para tener redundancia.',
          categoria: 'mal',
          porQue: 'Las conexiones directas redundantes entre nodos son propias de la Malla.',
        },
        {
          id: 'i5',
          texto: 'Estructura jerárquica con una raíz o cabezal (headend) y ramificaciones sin ciclos.',
          categoria: 'arb',
          porQue: 'La jerarquía con raíz y ramificaciones sin ciclos es la topología en Árbol.',
        },
        {
          id: 'i6',
          texto: 'Estrellas por departamento conectadas entre sí por un bus troncal.',
          categoria: 'hib',
          porQue: 'Combinar dos o más topologías (estrellas + bus) es una topología Híbrida o Mixta.',
        },
      ],
    },
    {
      id: 'n3-t2-troncal',
      tipo: 'seleccion',
      titulo: 'Cae el cable troncal',
      enunciado: 'En la Sala de Topologías simulas la caída del cable troncal de una red en Bus. ¿Qué ocurre?',
      wiki: ['n3-concepto-bus'],
      porQue: 'En la topología en Bus, un fallo en el cable troncal cae toda la red.',
      opciones: [
        { id: 'a', texto: 'Cae toda la red.' },
        {
          id: 'b',
          texto: 'Solo se desconecta la última estación.',
          error: 'En el Bus todos los dispositivos comparten el troncal: un fallo en el cable troncal cae toda la red, no solo una estación.',
        },
        {
          id: 'c',
          texto: 'Nada: otros enlaces dan redundancia.',
          error: 'La redundancia es propia de la Malla. El Bus tiene un único cable troncal compartido y, si cae, cae toda la red.',
        },
      ],
      correcta: 'a',
    },
    {
      id: 'n3-t3-nodo',
      tipo: 'seleccion',
      titulo: 'Se apaga una estación',
      enunciado: 'La Municipalidad de Antigua usa una red en Estrella y la estación de la ventanilla 3 se apaga. ¿Qué ocurre con las demás?',
      wiki: ['n3-estrella'],
      porQue: 'En la topología en Estrella la caída de un nodo no afecta a los demás.',
      opciones: [
        {
          id: 'a',
          texto: 'Toda la red se interrumpe.',
          error: 'Eso pasaría si fallara el nodo central. En la Estrella la caída de un nodo no afecta a los demás.',
        },
        { id: 'b', texto: 'Las demás estaciones siguen funcionando.' },
        {
          id: 'c',
          texto: 'Se rompe el anillo.',
          error: 'La Estrella no forma un anillo: cada nodo se conecta directo al equipo central, por eso la caída de uno no afecta a los demás.',
        },
      ],
      correcta: 'b',
    },
    {
      id: 'n3-t4-central',
      tipo: 'seleccion',
      titulo: 'Falla el nodo central',
      enunciado: 'En esa misma red en Estrella, ahora falla el switch central. ¿Cuál es el efecto?',
      wiki: ['n3-estrella'],
      porQue: 'Si falla el nodo central de una Estrella, se interrumpe toda la red; por eso el equipo central es su punto crítico.',
      opciones: [
        {
          id: 'a',
          texto: 'Solo se pierde una estación.',
          error: 'Una estación caída no afecta a las demás, pero el nodo central conecta a todas: si falla, se interrumpe toda la red.',
        },
        {
          id: 'b',
          texto: 'La red sigue igual por su redundancia.',
          error: 'La redundancia es una ventaja de la Malla. La Estrella depende del nodo central: si falla, se interrumpe toda la red.',
        },
        { id: 'c', texto: 'Se interrumpe toda la red.' },
      ],
      correcta: 'c',
    },
    {
      id: 'n3-t5-anillo',
      tipo: 'seleccion',
      titulo: 'Un nodo falla en el anillo',
      enunciado: 'En un anillo Token Ring (IEEE 802.5) un nodo falla y el anillo se interrumpe. ¿Qué recurso evita ese problema?',
      wiki: ['n3-anillo'],
      porQue: 'En el Anillo, un fallo en un nodo interrumpe el anillo, a menos que se use doble anillo.',
      opciones: [
        {
          id: 'a',
          texto: 'Pasar la red a un cable troncal compartido.',
          error: 'Un troncal compartido es un Bus, con su propia debilidad: si cae el cable troncal, cae toda la red. Para el anillo la solución es el doble anillo.',
        },
        { id: 'b', texto: 'Usar un doble anillo.' },
        {
          id: 'c',
          texto: 'No hace falta nada: el testigo salta el nodo caído.',
          error: 'En un anillo simple, un fallo en un nodo interrumpe el anillo. Solo con doble anillo se evita.',
        },
      ],
      correcta: 'b',
    },
    {
      id: 'n3-t6-malla',
      tipo: 'seleccion',
      titulo: 'Máxima tolerancia a fallos',
      enunciado: 'La Municipalidad exige alta tolerancia a fallos y redundancia, aunque cueste más cableado y puertos. ¿Qué topología recomiendas?',
      wiki: ['n3-malla', 'n3-concepto-bus', 'n3-estrella'],
      porQue: 'La Malla ofrece alta tolerancia a fallos y redundancia, con el costo elevado de cableado y puertos.',
      opciones: [
        {
          id: 'a',
          texto: 'Bus',
          error: 'El Bus es económico, pero si falla el cable troncal cae toda la red: no es tolerante a fallos.',
        },
        {
          id: 'b',
          texto: 'Estrella',
          error: 'En la Estrella, si falla el nodo central se interrumpe toda la red: no ofrece la redundancia pedida.',
        },
        { id: 'c', texto: 'Malla' },
        {
          id: 'd',
          texto: 'Árbol',
          error: 'El Árbol es jerárquico, con raíz y ramificaciones sin ciclos: no ofrece la redundancia de conexiones de una Malla.',
        },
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
        texto: 'Técnico, la Municipalidad de Antigua está renovando sus oficinas. Hay que cablear las estaciones según la topología que corresponda y probar qué pasa si algo falla. Revisa NetWiki.',
      },
      {
        de: 'cliente3',
        tipo: 'llamada',
        texto: 'Habla la Municipalidad de Antigua. Nuestra red en estrella se cae por completo cuando falla el equipo central. Queremos entender nuestras opciones.',
      },
      {
        de: 'mentor',
        tipo: 'mensaje',
        texto: 'Ven a la Sala de Topologías. Cableamos cada una y simulamos fallos. Conocer cómo se cae cada topología es lo que distingue a un buen técnico.',
      },
    ],
    durante: [
      {
        de: 'cliente3',
        tipo: 'mensaje',
        texto: 'Necesitamos que los servicios de ventanilla no se interrumpan, aunque cueste más. ¿Qué topología nos conviene y por qué?',
      },
    ],
    final: [
      {
        de: 'cliente3',
        tipo: 'mensaje',
        texto: 'Las oficinas quedaron cableadas y las pruebas de falla salieron como esperábamos. Muchas gracias por la explicación.',
      },
      {
        de: 'jefe',
        tipo: 'mensaje',
        texto: 'Eres Técnico Nivel 2. Te entrego la Crimpadora RJ-45 y un organizador de herramientas para tu mesa. Siguiente: medios de transmisión.',
      },
    ],
    consultaTecnica: {
      de: 'cliente3',
      pregunta: '¿Cuál es el problema de nuestra red y cómo lo vas a resolver?',
      opciones: [
        {
          id: 'a',
          calidad: 'vaga',
          texto: 'La red se cae cuando algo falla. Habrá que cambiar el cableado y ver si mejora.',
          feedback: 'Demasiado impreciso. ¿Qué falla exactamente y qué topología usan hoy? Reformula indicando la causa y la topología alternativa.',
        },
        {
          id: 'b',
          calidad: 'incorrecta',
          texto: 'En una estrella cae toda la red si falla un nodo cualquiera. Pasaremos todo a un bus con un solo cable.',
          feedback:
            'Eso no es así: en la Estrella la caída de un nodo no afecta a los demás; solo falla toda la red si cae el nodo central. Y el Bus se cae completo si falla su troncal. Reformula.',
        },
        {
          id: 'c',
          calidad: 'vaga',
          texto: 'Necesitan una red mejor. Pondré algo más moderno y listo.',
          feedback: '"Algo más moderno" no es un diagnóstico. Nombra la topología y explica qué ventaja y qué costo tiene según la guía. Reformula.',
        },
        {
          id: 'd',
          calidad: 'excelente',
          texto:
            'Su Estrella depende del nodo central: si falla, se interrumpe toda la red. Para tolerancia a fallos propongo Malla, con conexiones directas y redundancia, aceptando más costo de cableado y puertos.',
          feedback: 'Excelente: causa, topología alternativa, ventaja y costo. Así se explica a un cliente. Sumas bonificación de reputación.',
        },
      ],
    },
  },

  /* ---------------------------------------------------------- Recompensa */
  recompensa: {
    rango: 'Técnico Nivel 2',
    herramienta: {
      id: 'crimpadora',
      nombre: 'Crimpadora RJ-45',
      descripcion: 'Permite armar los extremos de los cables de las estaciones de trabajo con conectores RJ-45.',
    },
    creditos: 200,
    reputacion: 50,
    mesa: { id: 'organizador', nombre: 'Organizador de herramientas' },
  },
};
