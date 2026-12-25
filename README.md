Código para la creación de página web del Ateneo Musical de Mieres

Web pública de la asociación (agrupaciones, historia, calendario, noticias, galería, transparencia, contacto y alta de socios) y **panel de administración** desde el que se edita todo el contenido sin tocar código.

> Dentro del panel, en **Ayuda** (`/admin/ayuda/`), hay una guía para quien edita la web y una documentación técnica más corta que este archivo.

---

## Índice

1. [Tecnología](#tecnología)
2. [Estructura del proyecto](#estructura-del-proyecto)
3. [Trabajar en local](#trabajar-en-local)
4. [Panel de administración](#panel-de-administración)
5. [Gestor de contenidos (CMS)](#gestor-de-contenidos-cms)
6. [API PHP](#api-php)
7. [Base de datos](#base-de-datos)
8. [Formularios y correo](#formularios-y-correo)
9. [Seguridad](#seguridad)
10. [Publicar en Hostinger](#publicar-en-hostinger)

---

## Tecnología

| Parte | Tecnología |
| --- | --- |
| Web | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4 |
| Exportación | Estática (`output: "export"`, `trailingSlash: true`): en producción no hay servidor Node |
| API | PHP 7.4 o superior con PDO |
| Base de datos | MariaDB / MySQL (`utf8mb4`) |
| Correo | PHPMailer por SMTP (`api/vendor`) |
| Editor de textos del panel | TipTap (ProseMirror) |

---

## Estructura del proyecto

```
app/                    Páginas (una carpeta por ruta)
  admin/                Panel: inicio, contenido web, eventos, noticias, organigrama, ayuda
  pagina/               Páginas creadas desde el panel (/pagina/?p=<direccion>)
components/             Piezas de la web
  cms/                  Bloques y textos del gestor de contenidos (lado web)
  paginas/              Cuerpo de cada página, conectado al gestor
  admin/                Panel
    cms/                Editor de contenidos: campos, listas, secciones, editor de texto
data/                   Contenido original de cada página (lo que se ve si nadie lo ha editado)
lib/
  cms/                  Esquemas, documentos, registro, cliente, formato de textos
  admin*.ts             Llamadas del panel a la API
api/                    PHP público
  admin/                PHP del panel (necesita sesión)
  correo/               Logo para los correos
  sql/                  Tablas nuevas del gestor (se crean solas si faltan)
public/                 Imágenes, documentos y .htaccess de la web
```

---

## Trabajar en local

Requisitos: Node 20 o superior, PHP 7.4 o superior y MariaDB o MySQL.

```bash
npm install
php -S localhost:8000      # API, desde la raíz del proyecto
npm run dev                # web en http://localhost:3000
```

- `.env.development.local` (no se sube a git) apunta la web a la API local:
  ```
  NEXT_PUBLIC_API_URL=http://localhost:8000/api
  NEXT_PUBLIC_CONTACT_URL=http://localhost:8000/api/contacto.php
  NEXT_PUBLIC_SOCIOS_URL=http://localhost:8000/api/socios.php
  ```
- `api/eventos-config.local.php`: base de datos local, usuario principal del panel y carpeta de fotos.
- `api/config.php` (no se sube a git): correo SMTP. Para probar sin mandar correos reales, sirve un servidor como Mailpit (`api/config.local.php` es la plantilla).
- `npm run build` genera la web estática en `out/`.

---

## Panel de administración

Está en **`/admin`**. No se enlaza desde ninguna parte de la web y lleva `noindex`: solo se llega escribiendo la dirección. El login es un pentagrama: cada carácter de la contraseña añade una nota.

| Apartado | Qué permite |
| --- | --- |
| **Inicio** | Atajos, próximos eventos, noticia destacada y **usuarios del panel** |
| **Contenido web** | Editar todas las páginas, el menú, el pie, los patrocinadores, las redes, los datos de contacto y los formularios; crear y borrar **páginas nuevas** |
| **Eventos** | Calendario: crear, duplicar, publicar y destacar |
| **Noticias** | Noticias por bloques, con foto, fuentes de prensa y vista previa |
| **Organigrama** | Músicos de la Banda y voces de la Coral, por secciones y en orden |
| **Ayuda** | Guía de uso y documentación técnica |

Además:

- **Confirmación antes de cualquier cambio importante**: publicar, descartar, cargar una versión anterior, restablecer, borrar, pasar a borrador o salir sin guardar. Se usa un diálogo propio (`components/admin/confirmar.tsx`, `useConfirmar()`), no `window.confirm`.
- **Barra fija** abajo, con Vista previa, Ver en la web, Historial y Publicar (también con `Ctrl+S`).
- **Historial**: las 30 últimas versiones de cada parte, que se pueden cargar y volver a publicar.
- **Vista previa** sin publicar: el borrador se guarda en el navegador y la web lo enseña con `?vista-previa=1`.
- **Editor de texto** (TipTap): negrita, cursiva, enlaces (`Ctrl+K`) y resaltado en los títulos. Al pegar, solo se pega el texto.
- **Usuarios**: la cuenta principal (`ateneo`, definida en la configuración) es la única que crea, desactiva, cambia contraseñas y borra usuarios. Las demás cuentas editan la web, y su nombre queda en el historial.

---

## Gestor de contenidos (CMS)

Cada parte editable de la web es un **documento**: un JSON guardado en la base de datos con una clave en forma de ruta.

| Prefijo | Ejemplos |
| --- | --- |
| `pagina/` | `pagina/inicio`, `pagina/historia`, `pagina/charanga` |
| `global/` | `global/cabecera`, `global/pie`, `global/redes`, `global/patrocinadores`, `global/contacto` |
| `formulario/` | `formulario/contacto`, `formulario/socios` |
| `libre/` | páginas creadas en el panel: `libre/concierto-de-navidad` |

### Piezas

- **`lib/cms/esquema.ts`**: funciones para describir campos: `texto`, `parrafo`, `parrafos`, `lineas`, `imagen`, `enlace`, `siNo`, `numero`, `seleccion`, `grupo`, `lista` y `bloques`. Incluye `combinar()`, que mezcla lo guardado con el contenido original.
- **`lib/cms/documentos/*.ts`**: los documentos (`definirDocumento`), con su clave, sus campos y su contenido original (sacado de `data/*.js`).
- **`lib/cms/registro.ts`**: la lista de documentos del panel. `documentoPorClave()` también construye las páginas nuevas (`documentoLibre()`).
- **`lib/cms/bloques.ts`** y **`components/cms/bloques.tsx`**: secciones reutilizables (texto, imagen con texto, llamada a la acción, aviso, galería y vídeo, más las de la portada).
- **`lib/cms/cliente.ts`**: `useDocumento(DOC)` en la web. Junta las peticiones de la página en una sola llamada a `contenido.php`, empieza con el contenido original (la web nunca sale en blanco) y gestiona la vista previa.
- **`components/admin/cms/`**: el editor, que dibuja el formulario a partir del esquema. Ningún documento tiene un editor hecho a mano.
- **`lib/cms/formato.ts`**: formato de los textos, guardado como texto sencillo: `**negrita**`, `*cursiva*`, `[texto](/enlace)` y, en los títulos, `[palabras]` para el subrayado azul. En la web lo pinta `TextoRico` (`components/text-bold.jsx`).

### Hacer editable algo nuevo

1. Crea el documento en `lib/cms/documentos/`:
   ```ts
   export const MI_SECCION = definirDocumento({
     clave: "pagina/mi-seccion",
     titulo: "Mi sección",
     descripcion: "Qué es y dónde se ve.",
     grupo: "paginas",
     ruta: "/mi-seccion",
     campos: [texto("titulo", "Título", { resaltado: true }), parrafos("texto", "Texto")],
     porDefecto: { titulo: "Hola", texto: ["Primer párrafo."] },
   })
   ```
2. Añádelo a `DOCUMENTOS` en `lib/cms/registro.ts`. Ya aparece en el panel.
3. En el componente: `const d = useDocumento(MI_SECCION)`.
4. Si tiene enlaces o fotos con un nombre de campo nuevo, añádelo a `CLAVES_ENLACE` en `api/admin/contenidos.php` para que se valide.

### Páginas nuevas

Se crean en *Contenido web › Páginas nuevas* y se construyen solo con secciones. Como la web es estática, todas comparten la ruta `app/pagina/` y se ven en **`/pagina/?p=<direccion>`**.

- Solo se ven si tienen activado **Publicada**: `contenido.php` no devuelve las que no lo tienen.
- Las publicadas se añaden solas al `sitemap.xml`.
- Borrar una página es restablecer su documento: deja de existir, pero queda una copia en `web_revisiones`.

---

## API PHP

| Archivo | Uso |
| --- | --- |
| `contenido.php` | Documentos publicados (`?claves=a,b`). Público, sin caché. |
| `contacto.php`, `socios.php` | Formularios: validan (también los campos añadidos desde el panel), mandan el correo y el acuse de recibo (`acuse.php`). |
| `eventos.php`, `noticias.php`, `organigrama.php` | Datos públicos. |
| `noticia-pagina.php` | HTML de cada noticia para buscadores (`/noticias/<slug>/`). |
| `sitemap.php` | `/sitemap.xml`: páginas fijas, noticias y páginas nuevas publicadas. |
| `admin/login.php`, `logout.php`, `estado.php` | Sesión del panel. |
| `admin/contenidos.php` | Documentos: leer, guardar con control de versión (409 si otra persona guardó antes), historial y restablecer. |
| `admin/usuarios.php` | Usuarios del panel (solo la cuenta principal los gestiona). |
| `admin/eventos.php`, `noticias.php`, `organigrama.php`, `subir-imagen.php`, `subir-pdf.php` | Gestión del calendario, noticias, organigrama, fotos (`/uploads/{noticias,eventos,web}/`) y PDF de las noticias (`/uploads/documentos/`, hasta 20 MB). |

Los archivos que empiezan por `_` (`_web-contenidos.php`, `_formularios.php`, `admin/_sesion.php`, `admin/_usuarios.php`…) son código común: `api/.htaccess` impide abrirlos desde fuera.

---

## Base de datos

| Tabla | Contenido |
| --- | --- |
| `eventos` | Calendario |
| `noticias` | Noticias |
| `musicos`, `secciones` | Organigrama |
| `login_intentos` | Intentos de entrada fallidos (límite por IP) |
| **`web_contenidos`** | *Nueva.* Un JSON por documento editable, con su versión y quién lo guardó |
| **`web_revisiones`** | *Nueva.* Las 30 últimas versiones de cada documento |
| **`web_usuarios`** | *Nueva.* Usuarios del panel (contraseña con `password_hash`) |
| **`web_traducciones`** | *Nueva.* Versión en inglés de noticias y eventos (título, resumen, descripción, textos del cuerpo) |

Las tablas nuevas están en `api/sql/` (`web-contenidos.sql`, `web-usuarios.sql` y `web-traducciones.sql`). Usan `CREATE TABLE IF NOT EXISTS` y no modifican ninguna tabla anterior. El PHP también las crea solo la primera vez que se usa el panel.

---

## Formularios y correo

- **Contacto**: el tema elegido decide qué campos aparecen. Los temas, los textos y los campos extra se editan desde el panel (*Formularios*). El tema «Dudas sobre ser socio» es una pregunta, no una solicitud de alta.
- **Hazte socio**: solicitud de alta.
- Ambos mandan un correo al Ateneo y un **acuse de recibo** a quien escribe (HTML compatible con Gmail, Outlook y Apple Mail, con versión en texto). El acuse no repite el mensaje, para que nadie pueda usar el formulario para mandar texto a otras direcciones.

---

## Seguridad

- El panel no está enlazado y lleva `noindex`. La sesión va en una cookie `HttpOnly`, y cada cambio exige la cabecera `X-CSRF-Token`.
- Los intentos de entrada fallidos se limitan por IP. La comprobación de contraseña tarda lo mismo aunque el usuario no exista.
- Si se desactiva o se borra un usuario, su sesión deja de valer en la siguiente petición.
- `admin/contenidos.php` limita el tamaño y la profundidad del JSON, quita caracteres de control y solo acepta enlaces a la propia web, `http(s)`, `mailto:` y `tel:`.
- `uploads/` solo admite imágenes y PDF (se comprueba su contenido), nunca código.
- Las contraseñas del correo y de la base de datos están **solo** en archivos de configuración que no se suben a git.

---

## Publicar en Hostinger

Estructura en el hosting:

```
/home/<usuario>/
├── config/                     ← FUERA de la carpeta pública
│   ├── config.php              correo SMTP
│   └── eventos-config.php      base de datos, cuenta principal del panel, fotos
└── public_html/
    ├── (contenido de out/)     la web estática
    ├── .htaccess               viene en out/ (copiado de public/)
    ├── api/                    la carpeta api/ completa, con vendor/
    └── uploads/                fotos subidas desde el panel (no se toca)
```

### Pasos

1. **Generar la web**: `npm run build`. Se crea `out/`. En producción la web llama a la API en `/api`, así que no hace falta ningún `.env`.
2. **Copia de seguridad**: descarga `public_html/` y exporta la base de datos desde phpMyAdmin.
3. **Subir la web**: sube el **contenido** de `out/` a `public_html/` y reemplaza los archivos. No borres `public_html/api/config*`, `public_html/uploads/` ni nada que no venga de `out/`.
4. **Subir la API**: sube `api/` a `public_html/api/`, incluidos `vendor/` y los archivos nuevos (`_web-contenidos.php`, `_formularios.php`, `contenido.php`, `acuse.php`, `correo/`, `admin/contenidos.php`, `admin/usuarios.php`, `admin/_usuarios.php`, `sql/`). **No subas** `config.php`, `config.local.php` ni `eventos-config.local.php`: en el hosting se usan los de `/config/`.
5. **Base de datos**: en phpMyAdmin, importa `api/sql/web-contenidos.sql`, `api/sql/web-usuarios.sql` y `api/sql/web-traducciones.sql`. Si no lo haces, el panel crea las tablas solo, pero así ves cualquier error al momento. **No importes una copia completa de la base de datos local encima de la de producción**: borrarías los eventos y noticias reales.
6. **Configuración**: comprueba que `/config/eventos-config.php` tiene `admin_user`, `admin_password_hash` y `site_url`, y que `/config/config.php` tiene el SMTP real y los correos de destino del Ateneo.
7. **Comprobar**: abre la web y `/admin`, edita algo pequeño, publícalo y mira que se ve. Prueba el formulario de contacto y revisa `/sitemap.xml`.
