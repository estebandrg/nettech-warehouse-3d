/**
 * Pointer Lock (cursor capturado para mirar en primera persona).
 * Este módulo NO importa los stores: la app le pasa callbacks. Así se evitan dependencias circulares.
 *
 * Nota del navegador: ESC siempre libera el puntero y NO genera un evento `keydown`,
 * por eso la pausa se detecta con `pointerlockchange`.
 */

let canvas = null;

export function registrarCanvas(elemento) {
  canvas = elemento;
}

export function punteroBloqueado() {
  return !!canvas && document.pointerLockElement === canvas;
}

export function pedirPuntero() {
  if (!canvas || punteroBloqueado()) return;
  try {
    const resultado = canvas.requestPointerLock();
    // Chrome devuelve una promesa; si se rechaza, también se dispara `pointerlockerror`.
    if (resultado && typeof resultado.catch === 'function') resultado.catch(() => {});
  } catch {
    /* el evento pointerlockerror gestionará el fallo */
  }
}

export function soltarPuntero() {
  if (document.pointerLockElement) document.exitPointerLock();
}

export function instalarEscuchasPuntero({ alCambiar, alError }) {
  const cambio = () => alCambiar(punteroBloqueado());
  document.addEventListener('pointerlockchange', cambio);
  document.addEventListener('pointerlockerror', alError);
  return () => {
    document.removeEventListener('pointerlockchange', cambio);
    document.removeEventListener('pointerlockerror', alError);
  };
}
