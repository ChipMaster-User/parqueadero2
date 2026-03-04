export interface User {
  id: number
  username: string
  nombre: string
  email?: string
  rol: 'ADMIN' | 'OPERARIO' | 'CLIENTE'
  activo: boolean
}

export interface LoginCredentials {
  username: string
  password: string
}

export interface LoginResponse {
  access_token: string
  user: User
}
