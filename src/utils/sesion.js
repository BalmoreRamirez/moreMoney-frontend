// Un 401 del login significa credenciales inválidas, no sesión vencida.
export function debeCerrarSesion(error) {
  if (error?.response?.status !== 401) return false
  return !String(error.config?.url ?? '').endsWith('/auth/login')
}
