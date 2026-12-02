/** Acceso seguro a localStorage (puede fallar en modo privado o con cuota llena). */

export function leerJSON(clave, defecto = null) {
  try {
    const crudo = window.localStorage.getItem(clave);
    return crudo ? JSON.parse(crudo) : defecto;
  } catch {
    return defecto;
  }
}

export function guardarJSON(clave, valor) {
  try {
    window.localStorage.setItem(clave, JSON.stringify(valor));
    return true;
  } catch {
    return false;
  }
}

export function borrarClave(clave) {
  try {
    window.localStorage.removeItem(clave);
  } catch {
    /* sin acceso a localStorage: no hay nada que borrar */
  }
}
