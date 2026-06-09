import { getToken } from "./token-store";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

export interface ApiError {
  message: string;
  statusCode: number;
}

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const error = await res.json().catch(() => ({ message: "Erro inesperado" }));
    throw { message: error.message || "Erro inesperado", statusCode: res.status } as ApiError;
  }
  return res.json();
}

function getAuthHeaders(): Record<string, string> {
  if (typeof window === "undefined") return {};
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export const api = {
  get: <T>(path: string) =>
    fetch(`${API_URL}${path}`, {
      headers: { "Content-Type": "application/json", ...getAuthHeaders() },
    }).then((res) => handleResponse<T>(res)),

  post: <T>(path: string, body?: unknown) =>
    fetch(`${API_URL}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...getAuthHeaders() },
      body: body ? JSON.stringify(body) : undefined,
    }).then((res) => handleResponse<T>(res)),

  patch: <T>(path: string, body?: unknown) =>
    fetch(`${API_URL}${path}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", ...getAuthHeaders() },
      body: body ? JSON.stringify(body) : undefined,
    }).then((res) => handleResponse<T>(res)),

  delete: <T>(path: string) =>
    fetch(`${API_URL}${path}`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json", ...getAuthHeaders() },
    }).then((res) => handleResponse<T>(res)),
};
