export type ApiEnvelope<T> = { success: boolean; message?: string; data?: T };

function friendlyError(status: number, message?: string): Error {
  if (status === 401) {
    if (typeof window !== "undefined")
      window.location.assign(
        `/login?redirect=${encodeURIComponent(window.location.pathname + window.location.search)}`,
      );
    return new Error("Please sign in to continue.");
  }
  if (status === 403) return new Error("You don’t have permission to do that.");
  if (status >= 500)
    return new Error(
      "Something went wrong on our end. Please try again shortly.",
    );
  return new Error(
    message || "We couldn’t complete that request. Please try again.",
  );
}

export async function apiRequest<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`/api${path}`, {
      ...init,
      credentials: "include",
      headers: {
        ...(init?.body === undefined
          ? {}
          : { "Content-Type": "application/json" }),
        ...init?.headers,
      },
    });
  } catch {
    throw new Error(
      "We couldn’t reach GreenBasket. Check your internet connection and try again.",
    );
  }
  let envelope: ApiEnvelope<T>;
  try {
    envelope = (await response.json()) as ApiEnvelope<T>;
  } catch {
    throw friendlyError(response.status);
  }
  if (!response.ok || !envelope.success || envelope.data === undefined)
    throw friendlyError(response.status, envelope.message);
  return envelope.data;
}
