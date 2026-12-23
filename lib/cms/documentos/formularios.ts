// Formularios. Los campos fijos (nombre, correo, mensaje…) son los que
// necesita el Ateneo para responder y no se pueden quitar; además se pueden
// añadir campos propios, que llegan en el correo con su etiqueta.
// api/contacto.php y api/socios.php leen este mismo documento para validar.

import { lista, lineas, parrafo, seleccion, siNo, texto, type Campo } from "@/lib/cms/esquema"
import { definirDocumento } from "@/lib/cms/documento"

export const TIPOS_CAMPO = [
  { valor: "texto", texto: "Texto corto" },
  { valor: "parrafo", texto: "Texto largo" },
  { valor: "email", texto: "Correo electrónico" },
  { valor: "telefono", texto: "Teléfono" },
  { valor: "numero", texto: "Número" },
  { valor: "fecha", texto: "Fecha" },
  { valor: "seleccion", texto: "Desplegable" },
  { valor: "casilla", texto: "Casilla (sí / no)" },
]

export type CampoFormulario = {
  id: string
  etiqueta: string
  tipo: string
  obligatorio: boolean
  ayuda: string
  opciones: string[]
  asuntos: string[]   // solo en contacto: temas en los que aparece (vacío = en todos)
}

const camposPropios = (conAsuntos: boolean): Campo =>
  lista("campos", "Campos añadidos", {
    elemento: "campo",
    resumen: "etiqueta",
    max: 12,
    ayuda: "Aparecen antes de la casilla de privacidad y llegan en el correo con su etiqueta.",
    nuevo: { id: "", etiqueta: "Nuevo campo", tipo: "texto", obligatorio: false, ayuda: "", opciones: [], asuntos: [] },
    campos: [
      texto("etiqueta", "Pregunta o etiqueta"),
      seleccion("tipo", "Tipo de campo", TIPOS_CAMPO),
      siNo("obligatorio", "Obligatorio"),
      texto("ayuda", "Texto de ayuda", { ayuda: "Opcional. Aparece debajo de la etiqueta." }),
      lineas("opciones", "Opciones del desplegable", { ayuda: "Solo para «Desplegable»: una opción por línea." }),
      ...(conAsuntos
        ? [lineas("asuntos", "Mostrar solo en estos temas", { ayuda: "El identificador del tema, uno por línea (p. ej. contratar). Vacío: en todos." })]
        : []),
    ],
  })

export type Asunto = { valor: string; texto: string; pista: string }

export const FORMULARIO_CONTACTO = definirDocumento({
  clave: "formulario/contacto",
  titulo: "Formulario de contacto",
  descripcion: "Temas, textos y campos añadidos del formulario de Contacto.",
  grupo: "formularios",
  ruta: "/contacto#formulario",
  campos: [
    texto("titulo", "Título"),
    texto("pregunta", "Pregunta de los temas"),
    lista("asuntos", "Temas", {
      elemento: "tema",
      resumen: "texto",
      max: 12,
      ayuda: "Los temas «socio» y «otro» tienen comportamiento propio (aviso de Hazte socio y asunto libre).",
      nuevo: { valor: "", texto: "Nuevo tema", pista: "" },
      campos: [
        texto("texto", "Texto del tema"),
        texto("valor", "Identificador", { ayuda: "Sin espacios ni tildes, p. ej. «bodas». Se usa en los enlaces: /contacto?asunto=bodas" }),
        parrafo("pista", "Pista bajo el mensaje", { filas: 2 }),
      ],
    }),
    parrafo("avisoSocio", "Aviso del tema «Dudas sobre ser socio»", { negritas: true, filas: 3 }),
    camposPropios(true),
    texto("boton", "Texto del botón de enviar"),
    texto("exito", "Mensaje al enviar"),
  ],
  porDefecto: {
    titulo: "Envíanos un mensaje",
    pregunta: "¿Sobre qué quieres escribirnos?",
    asuntos: [
      { valor: "contratar", texto: "Contratar una actuación", pista: "Cuéntanos la fecha, el lugar y qué tipo de evento es (fiestas, concierto, boda, procesión…)." },
      { valor: "banda", texto: "Unirme a la banda", pista: "Dinos qué instrumento tocas y cuánto tiempo llevas tocando." },
      { valor: "coral", texto: "Unirme a la coral", pista: "Cuéntanos si has cantado antes en algún coro. No hace falta experiencia." },
      { valor: "socio", texto: "Dudas sobre ser socio", pista: "" },
      { valor: "patrocinio", texto: "Patrocinio", pista: "Cuéntanos qué empresa o entidad representas y qué tipo de colaboración te interesa." },
      { valor: "otro", texto: "Otro tema", pista: "" },
    ] as Asunto[],
    avisoSocio: "Pregúntanos lo que quieras sobre ser socio. Ojo: este mensaje es una consulta, **no una solicitud de alta**. Para darte de alta, usa el formulario de Hazte socio: solo te llevará un minuto.",
    campos: [] as CampoFormulario[],
    boton: "Enviar mensaje",
    exito: "Mensaje enviado, ¡Gracias!",
  },
})

export const FORMULARIO_SOCIOS = definirDocumento({
  clave: "formulario/socios",
  titulo: "Formulario de Hazte socio",
  descripcion: "Textos, teléfono y campos añadidos de la solicitud de alta.",
  grupo: "formularios",
  ruta: "/join#solicitar-alta",
  campos: [
    texto("titulo", "Título"),
    texto("nota", "Nota bajo el título", { ayuda: "Detrás se añade la explicación de los campos obligatorios." }),
    siNo("telefono", "Pedir teléfono (opcional para quien lo rellena)"),
    camposPropios(false),
    texto("boton", "Texto del botón de enviar"),
    texto("notaPie", "Nota bajo el botón"),
    texto("exito", "Mensaje al enviar"),
  ],
  porDefecto: {
    titulo: "Solicita tu alta",
    nota: "Hay que ser mayor de edad.",
    telefono: true,
    campos: [] as CampoFormulario[],
    boton: "Quiero hacerme socio",
    notaPie: "No pagas nada aquí: el Ateneo te contacta para completar el alta.",
    exito: "Solicitud enviada, ¡Gracias!",
  },
})

/** Identificador de un campo añadido a partir de su etiqueta (si no tiene). */
export function idCampo(campo: Pick<CampoFormulario, "id" | "etiqueta">, i: number): string {
  if (campo.id) return campo.id
  const base = campo.etiqueta.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")
  return (base || "campo").slice(0, 40) + "-" + (i + 1)
}
