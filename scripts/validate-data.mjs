/**
 * Validador de datos de niveles.
 *   npm run validate                    → los 8 niveles + reglas globales (usa src/data/niveles/index.js)
 *   node scripts/validate-data.mjs 1 2  → solo los niveles indicados (archivos nivelN.js)
 */
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const aqui = path.dirname(fileURLToPath(import.meta.url));
const raiz = path.resolve(aqui, '..');
const cargar = (rel) => import(pathToFileURL(path.join(raiz, rel)).href);

const { validarNivel, validarBase, resumenNivel } = await cargar('src/data/validate.js');
const pedidos = process.argv.slice(2).map(Number).filter(Number.isInteger);

let errores = [];
if (pedidos.length) {
  for (const id of pedidos) {
    try {
      const mod = await cargar(`src/data/niveles/nivel${id}.js`);
      console.log(resumenNivel(mod.default));
      errores.push(...validarNivel(mod.default));
    } catch (ex) {
      errores.push(`Nivel ${id}: no se pudo cargar nivel${id}.js → ${ex.message}`);
    }
  }
} else {
  const { NIVELES } = await cargar('src/data/niveles/index.js');
  NIVELES.forEach((n) => console.log(resumenNivel(n)));
  errores = validarBase(NIVELES);
}

if (errores.length) {
  console.error(`\n✖ ${errores.length} error(es) en los datos:`);
  errores.forEach((m) => console.error('  - ' + m));
  process.exit(1);
}
console.log('\n✔ Datos válidos.');
