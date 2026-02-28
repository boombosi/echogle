const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PASSWORD_REGEX = /^[!-~]{6,16}$/
const VERIFY_CODE_REGEX = /^\d{4}$/

export function isValidEmail(email: string): boolean {
  return EMAIL_REGEX.test(email)
}

export function isValidPassword(password: string): boolean {
  return PASSWORD_REGEX.test(password)
}

export function isValidCode(code: string): boolean {
  return VERIFY_CODE_REGEX.test(code)
}

export function isPasswordConfirmed(password: string, confirmPassword: string): boolean {
  return password === confirmPassword
}
