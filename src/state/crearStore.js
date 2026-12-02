/**
 * Mini-store reactivo sin dependencias (equivalente ligero a zustand).
 * Se usa useSyncExternalStore de React 18, así que no hay que instalar nada más.
 *
 *   const useX = crearStore((set, get) => ({ n: 0, inc: () => set({ n: get().n + 1 }) }));
 *   const n = useX((s) => s.n);        // en componentes (el selector debe devolver valores estables)
 *   useX.getState().inc();             // fuera de React (p. ej. dentro de useFrame)
 */
import { useSyncExternalStore } from 'react';

export function crearStore(inicializador) {
  let estado;
  const oyentes = new Set();

  const get = () => estado;
  const set = (parcial) => {
    const siguiente = typeof parcial === 'function' ? parcial(estado) : parcial;
    if (siguiente == null || siguiente === estado) return;
    estado = { ...estado, ...siguiente };
    oyentes.forEach((l) => l());
  };
  const subscribe = (oyente) => {
    oyentes.add(oyente);
    return () => oyentes.delete(oyente);
  };

  estado = inicializador(set, get);

  const identidad = (s) => s;
  function useStore(selector = identidad) {
    return useSyncExternalStore(
      subscribe,
      () => selector(estado),
      () => selector(estado),
    );
  }
  useStore.getState = get;
  useStore.setState = set;
  useStore.subscribe = subscribe;
  return useStore;
}
