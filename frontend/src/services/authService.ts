import { apiClient } from './api'
import type {
  LoginPayload,
  RegisterPayload,
  TokenResponse,
  User,
} from '../types'

export async function login(payload: LoginPayload): Promise<TokenResponse> {
  const { data } = await apiClient.post<TokenResponse>('/auth/login', payload)
  return data
}

export async function register(
  payload: RegisterPayload,
): Promise<TokenResponse> {
  const { data } = await apiClient.post<TokenResponse>('/auth/register', payload)
  return data
}

export async function getMe(): Promise<User> {
  const { data } = await apiClient.get<User>('/auth/me')
  return data
}

export async function googleLogin(
  accessToken: string,
): Promise<TokenResponse> {
  const { data } = await apiClient.post<TokenResponse>('/auth/google', {
    access_token: accessToken,
  })
  return data
}