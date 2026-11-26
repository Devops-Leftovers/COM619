const apiBaseUrl = import.meta.env.VITE_API_URL?.trim().replace(/\/+$/, "") ?? ""

export function apiUrl(path: string): string {
  return `${apiBaseUrl}${path}`
}
