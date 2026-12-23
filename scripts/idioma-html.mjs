// Se ejecuta solo después de `next build` (ver "build" en package.json).
// La web tiene un único <html lang="es"> para todas las páginas; aquí se cambia
// a lang="en" en las páginas en inglés (out/en/…), para que buscadores y
// lectores de pantalla sepan el idioma sin esperar a que cargue JavaScript.

import { readdir, readFile, writeFile } from "node:fs/promises"
import { join } from "node:path"

const carpeta = join(process.cwd(), "out", "en")

async function paginas(dir) {
  const res = []
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const ruta = join(dir, e.name)
    if (e.isDirectory()) res.push(...(await paginas(ruta)))
    else if (e.name.endsWith(".html")) res.push(ruta)
  }
  return res
}

let cambiadas = 0
for (const ruta of await paginas(carpeta)) {
  const html = await readFile(ruta, "utf8")
  const nuevo = html.replace(/<html lang="es"/, '<html lang="en"')
  if (nuevo !== html) {
    await writeFile(ruta, nuevo)
    cambiadas++
  }
}
console.log(`Idioma: ${cambiadas} páginas en inglés marcadas con lang="en".`)
