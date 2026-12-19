export type ApiEnvelope<T> = { success: boolean; message?: string; data?: T };

export async function apiRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`/api${path}`, {
    ...init,
    credentials: 'include',
    headers: { ...(init?.body === undefined ? {} : { 'Content-Type': 'application/json' }), ...init?.headers },
  });
  const envelope = await response.json() as ApiEnvelope<T>;
  if (!response.ok || !envelope.success || envelope.data === undefined) {
    throw new Error(envelope.message || 'Request failed');
  }
  return envelope.data;
}
