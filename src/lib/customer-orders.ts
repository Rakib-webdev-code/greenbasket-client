import { apiRequest } from "@/lib/api-client";

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "processing"
  | "ready_for_delivery"
  | "out_for_delivery"
  | "delivered"
  | "cancelled";
export type OrderPaymentStatus = "paid" | "unpaid";
export type CustomerOrder = {
  _id: string;
  orderNo: string;
  tranId: string;
  storeId: { _id: string; name: string; address?: string };
  items: Array<{ name: string; quantity: number }>;
  subtotal: number;
  discount: number;
  deliveryCharge: number;
  total: number;
  paymentMethod: "cod" | "sslcommerz";
  paymentStatus: OrderPaymentStatus;
  status: OrderStatus;
  createdAt: string;
};

export async function loadCustomerOrders(status?: OrderStatus | "") {
  const query = status ? `?status=${encodeURIComponent(status)}` : "";
  const result = await apiRequest<{ items: CustomerOrder[] }>(
    `/orders/my${query}`,
  );
  return result.items;
}

export async function cancelCustomerOrder(orderId: string) {
  return apiRequest<{ order: CustomerOrder }>(
    `/orders/${encodeURIComponent(orderId)}/cancel`,
    { method: "PATCH" },
  );
}
