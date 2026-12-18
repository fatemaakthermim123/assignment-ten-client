import { authClient } from "./auth-client";

export async function authFetch(
  path: string,
  init?: RequestInit,
): Promise<Response> {
  const { data } = await authClient.token();
  const token = data?.token;

  if (!token) {
    return new Response(null, { status: 401 });
  }

  const headers = new Headers(init?.headers);
  headers.set("Authorization", `Bearer ${token}`);
  if (!(init?.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  return fetch(`${process.env.NEXT_PUBLIC_API_URL}${path}`, {
    ...init,
    headers,
  });
}
