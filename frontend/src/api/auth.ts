import { apiUrl } from "./url"

export interface AuthResponse {
  token: string
  expiresAt: string
  userId: string
  displayName: string
  email: string
}

export interface RegisterRequest {
  displayName: string
  email: string
  password: string
  confirmPassword: string
}

export interface LoginRequest {
  email: string
  password: string
}

export interface UserProfile {
  id: string
  displayName: string
  email: string
  bio: string | null
  darkMode: boolean
  units: string
}

function fetchAuth(url: string, options: RequestInit): Promise<Response> {
  return fetch(url, options).catch(() => {
    throw new Error("Unable to reach RecipeHub. Please try again.")
  })
}

async function authRequest(
  endpoint: string,
  body: LoginRequest | RegisterRequest,
  signal?: AbortSignal,
): Promise<AuthResponse> {
  const response = await fetchAuth(apiUrl(`/api/auth/${endpoint}`), {
    method: "POST",
    signal,
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  })

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error("Invalid email or password.")
    }

    if (response.status >= 500) {
      throw new Error("RecipeHub authentication is temporarily unavailable. Please try again.")
    }

    const error = await response.json().catch(() => null)

    const validationMessages = error?.errors
      ? Object.values(error.errors)
          .flat()
          .filter((message): message is string => typeof message === "string")
          .join(" ")
      : null

    throw new Error(
      validationMessages || error?.message || "Authentication failed. Please try again.",
    )
  }

  return (await response.json()) as AuthResponse
}

export function loginUser(request: LoginRequest, signal?: AbortSignal): Promise<AuthResponse> {
  return authRequest("login", request, signal)
}

export function registerUser(
  request: RegisterRequest,
  signal?: AbortSignal,
): Promise<AuthResponse> {
  return authRequest("register", request, signal)
}

export async function getCurrentUser(token: string, signal?: AbortSignal): Promise<UserProfile> {
  const response = await fetchAuth(apiUrl("/api/auth/me"), {
    method: "GET",
    signal,
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })

  if (!response.ok) {
    throw new Error("Unable to retrieve your account.")
  }

  return (await response.json()) as UserProfile
}

export type ProfileUpdate = Pick<UserProfile, "displayName" | "bio" | "darkMode" | "units">

export async function updateProfile(token: string, profile: ProfileUpdate): Promise<void> {
  const response = await fetchAuth(apiUrl("/api/auth/me"), {
    method: "PUT",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(profile),
  })
  if (!response.ok) throw new Error(`Unable to save your profile (${response.status}).`)
}

export async function deleteAccount(token: string, password: string): Promise<void> {
  const response = await fetchAuth(apiUrl("/api/auth/me"), {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ password }),
  })

  if (response.status === 400) {
    throw new Error("Password is incorrect.")
  }

  if (!response.ok) {
    throw new Error(`Unable to delete your account (${response.status}).`)
  }
}
