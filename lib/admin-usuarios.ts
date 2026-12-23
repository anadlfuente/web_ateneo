// Usuarios del panel (api/admin/usuarios.php). Solo la cuenta principal puede crearlos.

import { peticionAdmin } from "@/lib/admin"

export type UsuarioPanel = {
  id: number
  usuario: string
  nombre: string
  activo: boolean
  creado_en: string
  creado_por: string | null
  ultimo_acceso: string | null
}

export type ListaUsuarios = {
  principal: { usuario: string; nombre: string }
  usuarios: UsuarioPanel[]
  puedeGestionar: boolean
  yo: string
}

type Respuesta = { usuarios: UsuarioPanel[] }

export const listarUsuarios = () => peticionAdmin<ListaUsuarios>("usuarios.php")

const accion = async (datos: Record<string, unknown>) =>
  (await peticionAdmin<Respuesta>("usuarios.php", { metodo: "POST", datos })).usuarios

export const crearUsuario = (usuario: string, nombre: string, contrasena: string) => accion({ accion: "crear", usuario, nombre, contrasena })
export const activarUsuario = (id: number, activo: boolean) => accion({ accion: "activar", id, activo })
export const cambiarContrasena = (id: number, contrasena: string) => accion({ accion: "contrasena", id, contrasena })
export const borrarUsuario = (id: number) => accion({ accion: "borrar", id })
