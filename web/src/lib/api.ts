// Único cliente HTTP del Front: ninguna pantalla llama a fetch directamente (docs/decisiones/0029).
import { config } from "./config";
import { clearSession, getToken } from "./session";
import type { Category, Product, ProductInput, SubCategory } from "./types";

/** Error de la API con sus mensajes (la API responde `message` como texto o como lista). */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly messages: string[],
  ) {
    super(messages.join("\n"));
  }
}

export const api = {
  login: (username: string, password: string) =>
    request<{ accessToken: string }>("GET", `/auth/login?${new URLSearchParams({ username, password })}`),

  getCategories: () => request<Category[]>("GET", "/categories"),
  getSubCategories: (categoryCode: string) =>
    request<SubCategory[]>("GET", `/categories/${encodeURIComponent(categoryCode)}/subcategories`),

  getProducts: () => request<Product[]>("GET", "/products"),
  getProduct: (id: number) => request<Product>("GET", `/products/${id}`),
  createProduct: (input: ProductInput) => request<Product>("POST", "/products", input),
  updateProduct: (id: number, input: ProductInput) => request<Product>("PATCH", `/products/${id}`, input),
  deleteProduct: (id: number) => request<void>("DELETE", `/products/${id}`),
};

/**
 * PDF §7 (docs/decisiones/0022): todas las peticiones llevan X-Jwt-Secret. En los GET el token
 * va en Authorization: Bearer; al crear, editar y eliminar, en el campo `token` del body.
 */
async function request<T>(method: string, path: string, body?: object): Promise<T> {
  const token = getToken();
  const isQuery = method === "GET";
  const headers: Record<string, string> = { "X-Jwt-Secret": config.jwtSecret };
  if (isQuery && token) headers.Authorization = `Bearer ${token}`;
  if (!isQuery) headers["Content-Type"] = "application/json";

  let response: Response;
  try {
    response = await fetch(`${config.apiUrl}${path}`, {
      method,
      headers,
      body: isQuery ? undefined : JSON.stringify({ ...body, token }),
    });
  } catch {
    throw new ApiError(0, ["No se pudo conectar con la API. ¿Está corriendo?"]);
  }

  // Un 401 con sesión abierta significa que el token ya no sirve: se cierra y la app vuelve al login.
  if (response.status === 401 && token) clearSession();
  if (!response.ok) throw await toApiError(response);
  return (response.status === 204 ? undefined : await response.json()) as T;
}

async function toApiError(response: Response): Promise<ApiError> {
  const body = await response.json().catch(() => null);
  const message = body?.message ?? `Error ${response.status}`;
  return new ApiError(response.status, Array.isArray(message) ? message : [message]);
}

/** Texto para mostrar al usuario a partir de cualquier error. */
export function errorMessages(error: unknown): string[] {
  if (error instanceof ApiError) return error.messages;
  return ["Ocurrió un error inesperado."];
}
