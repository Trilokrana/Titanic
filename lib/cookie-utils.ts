const COOKIE_NAME = "linkbroker-theme"

/**
 * Get a cookie value by name (client-side)
 */
export function getCookie(name: string): string | null {
  if (typeof document === "undefined") return null

  const value = `; ${document.cookie}`
  const parts = value.split(`; ${name}=`)

  if (parts.length === 2) {
    return parts.pop()?.split(";").shift() ?? null
  }

  return null
}

/**
 * Set a cookie (client-side)
 */
export function setCookie(name: string, value: string, days: number = 365): void {
  if (typeof document === "undefined") return

  const expires = new Date()
  expires.setTime(expires.getTime() + days * 24 * 60 * 60 * 1000)

  document.cookie = `${name}=${value};expires=${expires.toUTCString()};path=/;SameSite=Lax`
}

/**
 * Get theme cookie (client-side)
 */
export function getThemeCookie(): string | null {
  return getCookie(COOKIE_NAME)
}

/**
 * Set theme cookie (client-side)
 */
export function setThemeCookie(value: string): void {
  setCookie(COOKIE_NAME, value)
}
