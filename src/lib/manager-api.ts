export type ManagerProduct = {
  _id: string;
  name: string;
  description: string;
  image: string;
  price: number;
  discountPrice?: number | null;
  unit: string;
  stock: number;
  availability: "in_stock" | "low_stock" | "out_of_stock";
  category: { _id?: string; id?: string; name: string; slug?: string };
};
export type CategoryOption = { _id: string; name: string };
export type ManagerStore = {
  _id: string;
  name: string;
  address?: string;
  description?: string;
};

type ApiEnvelope<T> = { success: boolean; message?: string; data?: T };

export async function managerApi<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  const response = await fetch(`/api${path}`, {
    ...init,
    credentials: "include",
    headers: {
      ...(init?.body instanceof FormData
        ? {}
        : { "Content-Type": "application/json" }),
      ...init?.headers,
    },
  });
  const payload = (await response.json()) as ApiEnvelope<T>;
  if (!response.ok || !payload.success || payload.data === undefined)
    throw new Error(payload.message || "Request failed");
  return payload.data;
}
