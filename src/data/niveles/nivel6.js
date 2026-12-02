/**
 * NIVEL 6 — Arquitectura TCP/IP y Protocolos
 * Fuente: cuaderno `guia_fundamentos_redes.ipynb`, sección 6.
 */
export default {
  id: 6,
  slug: 'tcpip-protocolos',
  titulo: 'Arquitectura TCP/IP y Protocolos',
  modulo: 'Módulo 6 — Arquitectura TCP/IP',
  fuente: ['6'],
  estacion: { id: 'protocolos', nombre: 'Centro de Protocolos TCP/IP', color: '#60a5fa' },

  wiki: [
    {
      id: 'n6-capas-tcpip',
      titulo: 'La pila TCP/IP de 4 capas',
      resumen: 'TCP/IP es la pila de protocolos estándar de facto de Internet. Agrupa las 7 capas OSI en 4 capas.',
      puntos: [
        'Capa 4 Aplicación: reúne Aplicación, Presentación y Sesión del modelo OSI.',
        'Capa 3 Transporte: equivale a la capa de Transporte de OSI.',
        'Capa 2 Internet: equivale a la capa de Red de OSI.',
        'Capa 1 Interfaz de Red: reúne Enlace de Datos y Física de OSI.',
      ],
      tabla: {
        cabeceras: ['Capa TCP/IP', 'Capas OSI equivalentes', 'Protocolos principales'],
        filas: [
          ['4. Aplicación', 'Aplicación, Presentación, Sesión', 'HTTP, HTTPS, FTP, SMTP, POP3, DNS, DHCP, Telnet, SSH, SNMP'],
          ['3. Transporte', 'Transporte', 'TCP (orientado a conexión, fiable, acuerdo en 3 pasos), UDP (sin conexión, rápido)'],
          ['2. Internet', 'Red', 'IP (IPv4, IPv6), ARP (resolución MAC), ICMP (diagnóstico/ping), IPSec'],
          ['1. Interfaz de Red', 'Enlace de Datos, Física', 'Ethernet (802.3), Wi-Fi (802.11), Token Ring (802.5), PPP'],
        ],
      },
    },
    {
      id: 'n6-tcp-udp',
      titulo: 'TCP, UDP y el acuerdo en 3 pasos',
      resumen: 'La capa de Transporte ofrece dos protocolos: TCP, fiable y orientado a conexión, y UDP, rápido y sin conexión.',
      puntos: [
        'TCP: orientado a conexión y fiable.',
        'UDP: sin conexión y rápido.',
        'Acuerdo en 3 pasos de TCP (Three-Way Handshake): SYN → SYN-ACK → ACK, para establecer conexiones fiables.',
        'Ventana deslizante (Sliding Window): control de flujo dinámico en TCP.',
      ],
      tabla: {
        cabeceras: ['Protocolo', 'Tipo de servicio', 'Rasgos'],
        filas: [
          ['TCP', 'Orientado a conexión', 'Fiable; usa el acuerdo en 3 pasos y la ventana deslizante'],
          ['UDP', 'Sin conexión', 'Rápido'],
        ],
      },
    },
    {
      id: 'n6-ip-mac-arp',
      titulo: 'Direcciones IP, MAC y ARP',
      resumen: 'La IP ubica lógicamente al equipo; la MAC identifica físicamente su interfaz; ARP une ambas en la red local.',
      puntos: [
        'La dirección IP identifica lógicamente la ubicación en la red (IPv4 e IPv6 pertenecen a la capa Internet).',
        'La dirección MAC identifica físicamente la interfaz: es única, de 48 bits y está grabada en la tarjeta de red (NIC).',
        'ARP (Address Resolution Protocol) asocia una dirección IP conocida con su dirección MAC física en la red local.',
      ],
    },
    {
      id: 'n6-icmp-dns-dhcp',
      titulo: 'ICMP, DNS y DHCP',
      resumen: 'Tres protocolos de servicio: uno diagnostica, otro traduce nombres y otro reparte direcciones IP.',
      puntos: [
        'ICMP (Internet Control Message Protocol): protocolo auxiliar de IP para mensajes de diagnóstico y reporte de errores; es la base del comando ping.',
        'DNS (Domain Name System): sistema jerárquico que traduce nombres de dominio (por ejemplo google.com) en direcciones IP.',
        'DHCP (Dynamic Host Configuration Protocol): asigna direcciones IP automáticamente a los dispositivos de la red.',
        'DNS y DHCP aparecen en la capa de Aplicación; ICMP y ARP, en la capa Internet.',
      ],
      tabla: {
        cabeceras: ['Protocolo', 'Pregunta que resuelve', 'Capa TCP/IP'],
        filas: [
          ['DHCP', '¿Qué dirección IP me toca?', 'Aplicación'],
          ['DNS', '¿Cuál es la IP de este nombre?', 'Aplicación'],
          ['ARP', '¿Cuál es la MAC de esta IP?', 'Internet'],
          ['ICMP (ping)', '¿Responde y llega el destino?', 'Internet'],
        ],
      },
    },
  ],

  mentor: {
    saludo:
      'Bienvenido al Centro de Protocolos. Aquí ya no solo cableas: hablas el idioma de Internet. Fíjate cómo ubico cada protocolo en su capa y qué pregunta resuelve cada uno.',
    demo: {
      titulo: 'Cómo ordenar los protocolos de TCP/IP',
      pasos: [
        {
          titulo: 'Las 4 capas de TCP/IP',
          narracion: 'Primero ubica cada protocolo en su capa. TCP/IP tiene 4: Aplicación, Transporte, Internet e Interfaz de Red.',
          visual: {
            tipo: 'bloques',
            bloques: [
              { t: '4 Aplicación', s: 'HTTP, DNS, DHCP' },
              { t: '3 Transporte', s: 'TCP, UDP' },
              { t: '2 Internet', s: 'IP, ARP, ICMP' },
              { t: '1 Interfaz de Red', s: 'Ethernet, Wi-Fi' },
            ],
            resaltar: [],
          },
        },
        {
          titulo: 'El acuerdo en 3 pasos',
          narracion: 'TCP abre una conexión fiable con tres mensajes en este orden: SYN, SYN-ACK y ACK.',
          visual: {
            tipo: 'bloques',
            bloques: [
              { t: 'SYN', s: 'Solicita la conexión' },
              { t: 'SYN-ACK', s: 'La acepta' },
              { t: 'ACK', s: 'La confirma' },
            ],
            resaltar: [0],
          },
        },
        {
          titulo: 'Ventana deslizante',
          narracion: 'Para no saturar al receptor, TCP usa la ventana deslizante: un control de flujo dinámico.',
          visual: {
            tipo: 'bloques',
            bloques: [
              { t: 'Emisor', s: 'Envía datos' },
              { t: 'Ventana deslizante', s: 'Ajusta el flujo dinámicamente' },
              { t: 'Receptor', s: 'Recibe los datos' },
            ],
            resaltar: [1],
          },
        },
        {
          titulo: 'IP, MAC y ARP',
          narracion: 'La IP dice dónde está el equipo; la MAC, quién es físicamente. ARP encuentra la MAC cuando solo conoces la IP.',
          visual: {
            tipo: 'lista',
            filas: [
              { k: 'IP', v: 'Ubicación lógica en la red' },
              { k: 'MAC', v: 'Identidad física de la interfaz' },
              { k: 'ARP', v: 'Con la IP conocida halla la MAC (red local)' },
            ],
            resaltar: [2],
          },
        },
        {
          titulo: 'Una pregunta, un protocolo',
          narracion: 'Pregúntate qué necesitas saber: tu IP, la IP de un nombre, la MAC de una IP o si el destino responde. Cada pregunta tiene su protocolo.',
          visual: {
            tipo: 'lista',
            filas: [
              { k: '¿Qué IP me toca?', v: 'DHCP' },
              { k: '¿Cuál es la IP de este nombre?', v: 'DNS' },
              { k: '¿Cuál es la MAC de esta IP?', v: 'ARP' },
              { k: '¿Responde el destino?', v: 'ICMP (ping)' },
            ],
            resaltar: [3],
          },
        },
      ],
    },
  },

  tareas: [
    {
      id: 'n6-t1-handshake',
      tipo: 'ordenar',
      titulo: 'Reparar el acuerdo en 3 pasos',
      enunciado: 'La conexión TCP al servidor de inventario no se establece: los mensajes del acuerdo llegaron desordenados. Ordénalos como lo exige TCP para abrir una conexión fiable.',
      wiki: ['n6-tcp-udp'],
      porQue: 'El cuaderno define el acuerdo en 3 pasos (Three-Way Handshake) de TCP como SYN → SYN-ACK → ACK para establecer conexiones fiables.',
      elementos: [
        { id: 'e1', texto: 'SYN' },
        { id: 'e2', texto: 'SYN-ACK' },
        { id: 'e3', texto: 'ACK' },
      ],
    },
    {
      id: 'n6-t2-capas',
      tipo: 'clasificar',
      titulo: 'Protocolos por capa TCP/IP',
      enunciado: 'Ordena el estante de protocolos: lleva cada protocolo a la capa de la pila TCP/IP a la que pertenece.',
      wiki: ['n6-capas-tcpip'],
      porQue: 'La tabla del cuaderno asigna HTTP, DNS y DHCP a Aplicación; TCP y UDP a Transporte; IP, ARP e ICMP a Internet; Ethernet, Wi-Fi y PPP a Interfaz de Red.',
      categorias: [
        { id: 'app', nombre: 'Aplicación' },
        { id: 'trans', nombre: 'Transporte' },
        { id: 'inet', nombre: 'Internet' },
        { id: 'red', nombre: 'Interfaz de Red' },
      ],
      items: [
        { id: 'i1', texto: 'HTTPS', categoria: 'app', porQue: 'HTTPS figura entre los protocolos de la capa de Aplicación.' },
        { id: 'i2', texto: 'DNS', categoria: 'app', porQue: 'DNS pertenece a la capa de Aplicación.' },
        { id: 'i3', texto: 'DHCP', categoria: 'app', porQue: 'DHCP pertenece a la capa de Aplicación.' },
        { id: 'i4', texto: 'TCP', categoria: 'trans', porQue: 'TCP es un protocolo de la capa de Transporte.' },
        { id: 'i5', texto: 'UDP', categoria: 'trans', porQue: 'UDP es un protocolo de la capa de Transporte.' },
        { id: 'i6', texto: 'IP (IPv4, IPv6)', categoria: 'inet', porQue: 'IP es el protocolo principal de la capa Internet.' },
        { id: 'i7', texto: 'ARP', categoria: 'inet', porQue: 'ARP (resolución MAC) está en la capa Internet.' },
        { id: 'i8', texto: 'ICMP', categoria: 'inet', porQue: 'ICMP (diagnóstico/ping) está en la capa Internet.' },
        { id: 'i9', texto: 'Ethernet (802.3)', categoria: 'red', porQue: 'Ethernet pertenece a la capa Interfaz de Red.' },
        { id: 'i10', texto: 'Wi-Fi (802.11)', categoria: 'red', porQue: 'Wi-Fi pertenece a la capa Interfaz de Red.' },
        { id: 'i11', texto: 'PPP', categoria: 'red', porQue: 'PPP pertenece a la capa Interfaz de Red.' },
      ],
    },
    {
      id: 'n6-t3-ventana',
      tipo: 'seleccion',
      titulo: 'Controlar el flujo',
      enunciado: 'Un receptor lento se satura porque el emisor envía datos sin ajustar su ritmo. ¿Qué mecanismo de TCP regula el flujo de forma dinámica?',
      wiki: ['n6-tcp-udp'],
      porQue: 'El cuaderno describe la ventana deslizante (Sliding Window) como el control de flujo dinámico de TCP.',
      opciones: [
        { id: 'a', texto: 'Acuerdo en 3 pasos', error: 'El acuerdo en 3 pasos (SYN, SYN-ACK, ACK) solo establece la conexión; no regula el flujo mientras se transmiten datos.' },
        { id: 'b', texto: 'Ventana deslizante (Sliding Window)' },
        { id: 'c', texto: 'ARP', error: 'ARP asocia una IP con su MAC en la red local; no controla el flujo de datos.' },
        { id: 'd', texto: 'DHCP', error: 'DHCP asigna direcciones IP automáticamente; no tiene relación con el flujo de TCP.' },
      ],
      correcta: 'b',
    },
    {
      id: 'n6-t4-ip-mac',
      tipo: 'seleccion',
      titulo: 'IP o MAC',
      enunciado: 'Un compañero anotó en la pizarra qué identifica cada dirección. ¿Cuál de las anotaciones es la correcta?',
      wiki: ['n6-ip-mac-arp'],
      porQue: 'Según el cuaderno, la IP identifica lógicamente la ubicación en la red y la MAC identifica físicamente la interfaz.',
      opciones: [
        { id: 'a', texto: 'La IP identifica físicamente la interfaz; la MAC, la ubicación lógica.', error: 'Está invertido: la IP identifica lógicamente la ubicación en la red y la MAC identifica físicamente la interfaz.' },
        { id: 'b', texto: 'La IP y la MAC identifican físicamente la tarjeta de red.', error: 'Solo la MAC es física (grabada en la NIC); la IP es lógica y ubica al equipo en la red.' },
        { id: 'c', texto: 'La IP identifica lógicamente la ubicación en la red; la MAC, físicamente la interfaz.' },
        { id: 'd', texto: 'ARP entrega a cada equipo su dirección IP de forma automática.', error: 'Eso lo hace DHCP. ARP asocia una IP ya conocida con su dirección MAC en la red local.' },
      ],
      correcta: 'c',
    },
    {
      id: 'n6-t5-protocolos',
      tipo: 'clasificar',
      titulo: 'Quién resuelve cada incidente',
      enunciado: 'En la bodega de Distribuidora Ceiba hay ocho incidentes. Asigna cada uno al protocolo que lo resuelve: DHCP, DNS, ARP o ICMP.',
      wiki: ['n6-icmp-dns-dhcp', 'n6-ip-mac-arp'],
      porQue: 'DHCP asigna IP automáticamente, DNS traduce nombres a IP, ARP asocia IP con MAC en la red local e ICMP envía mensajes de diagnóstico y error (base de ping).',
      categorias: [
        { id: 'dhcp', nombre: 'DHCP' },
        { id: 'dns', nombre: 'DNS' },
        { id: 'arp', nombre: 'ARP' },
        { id: 'icmp', nombre: 'ICMP' },
      ],
      items: [
        { id: 'i1', texto: 'Un lector nuevo se conecta y debe recibir su dirección IP sin configurarla a mano.', categoria: 'dhcp', porQue: 'DHCP asigna direcciones IP automáticamente a los dispositivos de la red.' },
        { id: 'i2', texto: 'Cada equipo de la bodega debe obtener su IP automáticamente al encender.', categoria: 'dhcp', porQue: 'La asignación automática de IP es la función de DHCP.' },
        { id: 'i3', texto: 'El usuario escribe un nombre de dominio y hace falta conocer su dirección IP.', categoria: 'dns', porQue: 'DNS traduce nombres de dominio en direcciones IP.' },
        { id: 'i4', texto: 'Necesitas traducir un nombre comprensible, como google.com, a una IP.', categoria: 'dns', porQue: 'DNS es el sistema jerárquico que traduce nombres a direcciones IP.' },
        { id: 'i5', texto: 'Un equipo conoce la IP de su vecino, pero necesita su dirección física para enviarle la trama.', categoria: 'arp', porQue: 'ARP asocia una IP conocida con su MAC física en la red local.' },
        { id: 'i6', texto: 'Debes obtener la MAC de la tarjeta que tiene una IP conocida en la red local.', categoria: 'arp', porQue: 'ARP resuelve la dirección MAC a partir de una IP.' },
        { id: 'i7', texto: 'Ejecutas ping para comprobar si un servidor responde.', categoria: 'icmp', porQue: 'ICMP es la base del comando ping.' },
        { id: 'i8', texto: 'Un router informa un error de entrega con un mensaje de diagnóstico.', categoria: 'icmp', porQue: 'ICMP se usa para mensajes de diagnóstico y reporte de errores.' },
      ],
    },
    {
      id: 'n6-t6-tcp-udp',
      tipo: 'seleccion',
      titulo: 'TCP o UDP',
      enunciado: 'La bodega necesita enviar archivos de inventario con entrega fiable, usando un acuerdo previo en 3 pasos. ¿Qué protocolo de Transporte eliges?',
      wiki: ['n6-tcp-udp', 'n6-capas-tcpip'],
      porQue: 'TCP es orientado a conexión, fiable y usa el acuerdo en 3 pasos; UDP es sin conexión y rápido (tabla TCP/IP del cuaderno).',
      opciones: [
        { id: 'a', texto: 'TCP' },
        { id: 'b', texto: 'UDP', error: 'UDP es sin conexión y rápido: no hace el acuerdo en 3 pasos ni ofrece una conexión fiable.' },
        { id: 'c', texto: 'ICMP', error: 'ICMP es un protocolo de diagnóstico de la capa Internet (base de ping), no de Transporte.' },
        { id: 'd', texto: 'IP', error: 'IP está en la capa Internet y no establece conexiones fiables; eso es propio de TCP, en Transporte.' },
      ],
      correcta: 'a',
    },
  ],

  comms: {
    inicio: [
      {
        de: 'jefe',
        tipo: 'mensaje',
        texto: 'Bienvenido al Centro de Protocolos TCP/IP. Aquí ya no solo cableas: hablas el idioma de Internet. Mira la demo de Don Rufino y luego atiende a Distribuidora Ceiba.',
      },
      {
        de: 'cliente6',
        tipo: 'llamada',
        texto: 'Habla Distribuidora Ceiba. En la bodega los lectores nuevos no obtienen dirección y otros equipos no abren el inventario por su nombre. ¿Pueden revisar qué protocolo falla?',
      },
    ],
    durante: [
      {
        de: 'mentor',
        tipo: 'mensaje',
        texto: 'Truco: pregúntate qué pregunta resuelve cada protocolo. ¿Qué IP me toca? ¿Cuál es la IP de este nombre? ¿Cuál es la MAC? ¿Responde el destino?',
      },
      {
        de: 'cliente6',
        tipo: 'mensaje',
        texto: 'Los montacargas están parados esperando datos del inventario. Cada minuto cuenta, ¿cómo vamos?',
      },
    ],
    final: [
      {
        de: 'cliente6',
        tipo: 'mensaje',
        texto: 'Listo, ya sabemos qué protocolo revisar en cada caso. Gracias por explicarnos con paciencia.',
      },
      {
        de: 'jefe',
        tipo: 'mensaje',
        texto: 'Gran trabajo. Subes a Especialista Senior. Tu siguiente parada es la Terminal de Numeración: allí las máquinas hablan en binario.',
      },
    ],
    consultaTecnica: {
      de: 'cliente6',
      pregunta: 'Los equipos responden al ping por su IP, pero no abren el inventario por su nombre. ¿Cuál es el problema y cómo lo vas a resolver?',
      opciones: [
        {
          id: 'a',
          texto: 'Es un problema de Internet. Reinicio todo y vemos si mejora.',
          calidad: 'vaga',
          feedback: 'Reiniciar todo no explica nada. Reformula: dime qué protocolo falla y qué dato indica el ping sobre el resto de la conexión.',
        },
        {
          id: 'b',
          texto: 'Falla ARP: voy a cambiar las direcciones MAC de todos los equipos de la bodega.',
          calidad: 'incorrecta',
          feedback: 'ARP solo asocia una IP con su MAC en la red local y, si el ping responde, esa parte funciona. Cambiar las MAC no ayuda. Revisa la ficha de DNS y reformula.',
        },
        {
          id: 'c',
          texto: 'El ping (ICMP) responde, así que la conectividad IP funciona. Lo que falla es traducir el nombre a una IP: revisaré el DNS y probaré de nuevo con el nombre.',
          calidad: 'excelente',
          feedback: 'Exacto. Usaste ICMP para descartar la conectividad IP y ubicaste el fallo en DNS, que traduce nombres a direcciones. Diagnóstico claro y profesional.',
        },
        {
          id: 'd',
          texto: 'Voy a probar con varios protocolos hasta que alguno funcione.',
          calidad: 'vaga',
          feedback: 'Probar al azar no es un plan. Reformula indicando qué protocolo sospechas, por qué y cómo lo comprobarás.',
        },
      ],
    },
  },

  recompensa: {
    rango: 'Especialista Senior',
    herramienta: {
      id: 'monitor-tcpip',
      nombre: 'Monitor de Protocolos TCP/IP',
      descripcion: 'Panel de mano que sigue el acuerdo en 3 pasos de TCP y señala si falla DHCP, DNS, ARP o ICMP en una conexión.',
    },
    creditos: 350,
    reputacion: 65,
    mesa: { id: 'router-mesa', nombre: 'Router de pruebas' },
  },
};
