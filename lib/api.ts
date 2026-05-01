export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000/api";

export type HttpMethod = "GET" | "POST" | "PATCH";
type ApiErrorResponse = { message?: string; error?: string };

export async function apiRequest<T>(
  endpoint: string,
  method: HttpMethod = "GET",
  body?: Record<string, unknown>,
  token?: string
): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = (await response.json()) as ApiErrorResponse | T;
  if (!response.ok) {
    const payload = data as ApiErrorResponse;
    const detailedMessage =
      payload.message && payload.error ? `${payload.message} ${payload.error}` : payload.message || payload.error;
    throw new Error(detailedMessage || "Request failed");
  }
  return data as T;
}
