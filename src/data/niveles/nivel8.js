/**
 * NIVEL 8 — Certificación Final: Integración de Redes
 * Repaso integrador de los módulos 1 a 7 del cuaderno `guia_fundamentos_redes.ipynb`.
 *
 * Las respuestas de conversión se CALCULAN con `schema.js` (nada escrito a mano).
 */
import { convertirBase, pasosDivision, pasosPotencias } from '../schema.js';

export default {
  id: 8,
  slug: 'certificacion-final',
  titulo: 'Certificación Final: Integración de Redes',
  modulo: 'Módulo 8 — Certificación Final: Integración de los Módulos 1 a 7',
  fuente: ['1', '2', '3', '4', '5', '6', '7'],
  estacion: { id: 'certificacion', nombre: 'Sala de Certificación', color: '#f87171' },

  /* ------------------------------------------------------------- NetWiki */
  wiki: [
    {
      id: 'n8-metodo',
      titulo: 'Método de diagnóstico integral',
      resumen: 'Ante una caída total se descarta primero lo más simple y cercano al cable, y se sube capa por capa.',
      puntos: [
        'Empieza por la capa física: energía, cables, conectores y LEDs de los equipos.',
        'Sigue con el enlace (switch, direcciones MAC) y luego con la red (direcciones IP, router).',
        'Termina en transporte y aplicación (puertos, servicios, DNS) solo si las capas inferiores están sanas.',
        'Cambiar configuraciones de capas altas antes de revisar el cable hace perder tiempo y puede empeorar el problema.',
      ],
    },
    {
      id: 'n8-capas',
      titulo: 'Capas, protocolos y equipos',
      resumen: 'Cada equipo y cada protocolo trabaja en una capa concreta del modelo OSI.',
      puntos: [
        'Modelo OSI de arriba abajo: Aplicación, Presentación, Sesión, Transporte, Red, Enlace de datos y Física.',
        'El hub y el cable trabajan en la capa 1; el switch, en la capa 2; el router, en la capa 3.',
        'TCP y UDP pertenecen a la capa de transporte (4); IP pertenece a la capa de red (3).',
      ],
      tabla: {
        cabeceras: ['Capa OSI', 'Capa TCP/IP', 'Ejemplos'],
        filas: [
          ['7 Aplicación', 'Aplicación', 'HTTP, DNS'],
          ['4 Transporte', 'Transporte', 'TCP, UDP'],
          ['3 Red', 'Internet', 'IP, router'],
          ['2 Enlace de datos', 'Acceso a la red', 'Ethernet, switch'],
          ['1 Física', 'Acceso a la red', 'Cable UTP, hub'],
        ],
      },
    },
    {
      id: 'n8-medios',
      titulo: 'Medios, topologías y dúplex',
      resumen: 'El medio y la topología fijan los límites de distancia, costo y tolerancia a fallas.',
      puntos: [
        'Un segmento de cable UTP Ethernet llega hasta 100 metros.',
        'La fibra óptica transporta luz, resiste interferencia electromagnética y cubre mayores distancias.',
        'En topología de estrella cada equipo se conecta a un punto central; si ese punto cae, cae toda la red.',
        'Half dúplex transmite en un sentido a la vez; full dúplex, en ambos sentidos simultáneamente.',
      ],
    },
    {
      id: 'n8-numeracion',
      titulo: 'Numeración y direcciones',
      resumen: 'Las direcciones IPv4 son 32 bits que se escriben como cuatro números decimales (octetos).',
      puntos: [
        'Una dirección IPv4 tiene 32 bits, agrupados en 4 octetos de 8 bits.',
        'Cada octeto va de 0 a 255 (00000000 a 11111111 en binario, 00 a FF en hexadecimal).',
        'El puerto estándar de HTTP es el 80 y el de HTTPS es el 443 (capa de transporte).',
      ],
    },
  ],

  /* -------------------------------------------------------------- Mentor */
  mentor: {
    saludo:
      'Llegó el examen final. Un cliente corporativo perdió toda su red y tú vas a diagnosticarla. Mira cómo ordeno el trabajo antes de tocar nada.',
    demo: {
      titulo: 'Cómo diagnosticar una caída total de red',
      pasos: [
        {
          titulo: 'Empezar por la capa física',
          narracion: 'Antes de abrir cualquier configuración reviso energía, cables y LEDs. Lo más simple se descarta primero.',
          visual: {
            tipo: 'bloques',
            bloques: [{ t: 'Física', s: 'cables, LEDs' }, { t: 'Enlace', s: 'switch' }, { t: 'Red', s: 'IP, router' }, { t: 'Transporte', s: 'puertos' }],
            resaltar: [0],
          },
        },
        {
          titulo: 'Subir al enlace y a la red',
          narracion: 'Si hay luz en los puertos, compruebo que el switch reenvíe tramas y que cada equipo tenga una IP válida.',
          visual: {
            tipo: 'bloques',
            bloques: [{ t: 'Física', s: 'ok' }, { t: 'Enlace', s: 'switch' }, { t: 'Red', s: 'IP, router' }, { t: 'Transporte', s: 'puertos' }],
            resaltar: [1, 2],
          },
        },
        {
          titulo: 'Leer una dirección IP en binario',
          narracion: 'Un octeto de la IP 192 se escribe 11000000: los dos bits más a la izquierda valen 128 y 64, y 128 + 64 = 192.',
          visual: { tipo: 'bits', bits: '11000000', resaltar: [0, 1] },
        },
        {
          titulo: 'Anotar el resultado por capa',
          narracion: 'Cierro con un informe breve que dice qué capa falló y qué se hizo, para que el cliente entienda el problema.',
          visual: {
            tipo: 'lista',
            filas: [
              { k: 'Capa 1', v: 'Cable suelto en el switch principal' },
              { k: 'Capa 2', v: 'Switch reenviando tramas' },
              { k: 'Capa 3', v: 'IP y puerta de enlace correctas' },
              { k: 'Capa 4+', v: 'Servicios respondiendo' },
            ],
            resaltar: [0],
          },
        },
      ],
    },
  },

  /* -------------------------------------------------------------- Tareas */
  tareas: [
    {
      id: 'n8-t1-primer-paso',
      tipo: 'seleccion',
      titulo: 'Caída total: primer paso',
      enunciado: 'Todos los equipos de Grupo Meridian perdieron conexión al mismo tiempo. ¿Qué haces primero?',
      wiki: ['n8-metodo'],
      porQue: 'Una caída total suele tener una causa simple y física; se descarta primero lo más cercano al cable antes de tocar configuraciones.',
      opciones: [
        { id: 'a', texto: 'Revisar energía, cables y LEDs del switch principal (capa física).' },
        { id: 'b', texto: 'Reconfigurar los servidores DNS.', error: 'DNS es capa de aplicación; no se revisa antes de confirmar que hay enlace físico.' },
        { id: 'c', texto: 'Reinstalar el navegador en cada equipo.', error: 'Un problema que afecta a todos al mismo tiempo no se origina en cada programa instalado.' },
        { id: 'd', texto: 'Asignar nuevas direcciones IP a todos los equipos.', error: 'Cambiar IP sin confirmar la capa física puede ocultar la causa real y agregar problemas.' },
      ],
      correcta: 'a',
    },
    {
      id: 'n8-t4-datos-clave',
      tipo: 'rango',
      titulo: 'Datos que debes saber de memoria',
      enunciado: 'Completa los valores estándar que usarás en la certificación.',
      wiki: ['n8-medios', 'n8-numeracion'],
      porQue: 'UTP llega a 100 m por segmento, IPv4 usa 32 bits y HTTPS usa el puerto 443.',
      campos: [
        { id: 'utp', etiqueta: 'Longitud máxima de un segmento UTP', unidad: 'm', correcto: 100, tolerancia: 0 },
        { id: 'ipv4', etiqueta: 'Bits de una dirección IPv4', unidad: 'bits', correcto: 32, tolerancia: 0 },
        { id: 'https', etiqueta: 'Puerto estándar de HTTPS', unidad: 'puerto', correcto: 443, tolerancia: 0 },
      ],
    },
    {
      id: 'n8-t5-octeto-binario',
      tipo: 'conversion',
      titulo: 'Un octeto de la IP en binario',
      enunciado: 'El primer octeto de la IP 192.168.1.10 vale 192. Conviértelo a binario (8 bits).',
      wiki: ['n8-numeracion'],
      porQue: 'Se divide 192 entre 2 hasta llegar a 0 y los residuos, leídos en orden inverso, forman el binario.',
      desde: { base: 10, valor: '192' },
      hacia: 2,
      respuesta: convertirBase('192', 10, 2),
      pasos: pasosDivision(192, 2),
    },
  ],

  /* --------------------------------------------------------------- Comms */
  comms: {
    inicio: [
      { de: 'jefe', tipo: 'mensaje', texto: 'Este es el examen final. Grupo Meridian se quedó sin red en todas sus oficinas.' },
      { de: 'corporativo', tipo: 'llamada', texto: 'Necesitamos la red de vuelta antes del cierre del día. Estamos perdiendo operaciones.' },
    ],
    durante: [
      { de: 'mentor', tipo: 'mensaje', texto: 'Respira y ordena: primero lo físico, luego sube capa por capa. No saltes pasos.' },
    ],
    final: [
      { de: 'jefe', tipo: 'mensaje', texto: 'Aprobaste la certificación. Ya eres Ingeniero Senior; lo demás lo ganaste en el almacén.' },
    ],
    consultaTecnica: {
      de: 'corporativo',
      pregunta: 'Ya funciona, pero queremos saber: ¿por qué empezaron revisando los cables y no el software?',
      opciones: [
        {
          id: 'a',
          texto: 'Porque es lo que siempre se hace.',
          calidad: 'vaga',
          feedback: 'Es cierto que es una costumbre, pero no explica la razón técnica.',
        },
        {
          id: 'b',
          texto:
            'Porque una falla en la capa física deja sin servicio a todas las capas superiores. Se descarta lo más simple primero y se sube capa por capa.',
          calidad: 'excelente',
          feedback: 'Exacto: explicaste la dependencia entre capas y el criterio del diagnóstico.',
        },
        {
          id: 'c',
          texto: 'Porque el software casi nunca falla en las redes.',
          calidad: 'incorrecta',
          feedback: 'El software también falla; la razón es el orden del diagnóstico, no que no falle.',
        },
        {
          id: 'd',
          texto: 'Porque los cables son más baratos de cambiar.',
          calidad: 'vaga',
          feedback: 'El costo no es el criterio principal; lo es la dependencia entre capas.',
        },
      ],
    },
  },

  /* ----------------------------------------------------------- Recompensa */
  recompensa: {
    rango: 'Ingeniero Senior',
    herramienta: {
      id: 'maletin-senior',
      nombre: 'Maletín Senior',
      descripcion: 'Kit completo de certificación con herramientas de campo, probadores y manuales para cualquier capa.',
    },
    creditos: 600,
    reputacion: 80,
    mesa: { id: 'trofeo', nombre: 'Trofeo de certificación' },
  },
};
