export function validateEmail(email: string): boolean {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return re.test(email)
}

export function validatePlaca(placa: string): boolean {
  return placa.length >= 5 && placa.length <= 10
}
