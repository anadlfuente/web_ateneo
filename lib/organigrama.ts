// Organigrama de la Banda y la Coral, leído de la base de datos a través del PHP.

export type Musico = {
  nombre: string
  cargo: string | null
}

export type SeccionOrganigrama = {
  nombre: string
  miembros: Musico[]
}

// Dirección del PHP. En local se pone en .env.local; en el hosting es "/api"
const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "/api"

// Pide el organigrama de una agrupación al PHP
export async function obtenerOrganigrama(agrupacion: "banda" | "coral"): Promise<SeccionOrganigrama[]> {
  const res = await fetch(`${API_URL}/organigrama.php?agrupacion=${agrupacion}`)
  if (!res.ok) throw new Error("No se pudo cargar el organigrama")
  return res.json()
}

// { nombre: "Nacho Fernández López", cargo: "Concertino" } → "Nacho Fernández López (Concertino)"
// Nombres de las secciones y cargos de la base de datos en inglés.
// Si se crea una sección nueva en el panel, añádela aquí (si no, sale en español).
const EN: Record<string, string> = {
  Clarinetes: "Clarinets", Flautas: "Flutes", Oboes: "Oboes", Saxofones: "Saxophones", Trompas: "French horns",
  Trompetas: "Trumpets", Trombones: "Trombones", Fagots: "Bassoons", "Bombardinos y Tubas": "Euphoniums and tubas",
  "Violonchelos y Contrabajo": "Cellos and double bass", "Percusión": "Percussion", Piano: "Piano",
  Sopranos: "Sopranos", Contraltos: "Altos", Tenores: "Tenors", Bajos: "Basses",
  "Clarinete bajo": "Bass clarinet", Concertino: "Concertmaster", "Clarinete requinto": "E-flat clarinet",
  Fliscorno: "Flugelhorn", Fliscornos: "Flugelhorns", Tubas: "Tubas", Bombardinos: "Euphoniums", Requinto: "E-flat clarinet",
  Director: "Conductor", Directora: "Conductor", Subdirector: "Assistant conductor", Subdirectora: "Assistant conductor",
}

/** Nombre de sección o cargo en el idioma de la página. */
export function traducirOrganigrama(texto: string, idioma: "es" | "en"): string {
  return idioma === "en" ? EN[texto.trim()] ?? texto : texto
}

export function nombreConCargo(m: Musico) {
  return m.cargo ? `${m.nombre} (${m.cargo})` : m.nombre
}