import type { CustomerOrder, OrderStatus } from "@/lib/customer-orders";
import { StatusBadge } from "@/components/CatalogUI";

const milestones: Array<{ status: OrderStatus; label: string; icon: string }> =
  [
    { status: "pending", label: "Pending", icon: "receipt" },
    { status: "confirmed", label: "Confirmed", icon: "task_alt" },
    { status: "processing", label: "Processing", icon: "inventory_2" },
    { status: "ready_for_delivery", label: "Ready", icon: "package_2" },
    {
      status: "out_for_delivery",
      label: "Out for Delivery",
      icon: "local_shipping",
    },
    { status: "delivered", label: "Delivered", icon: "home" },
  ];

export default function OrderTimeline({ order }: { order: CustomerOrder }) {
  const activeIndex =
    order.status === "cancelled"
      ? -1
      : milestones.findIndex((milestone) => milestone.status === order.status);
  return (
    <section
      aria-label="Order tracking timeline"
      className="rounded-lg border border-light-outline-variant bg-white p-5 md:p-7"
    >
      <div className="flex flex-col gap-3 border-b border-light-outline-variant pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-label-md uppercase text-light-on-surface-variant">
            Live tracking
          </p>
          <h2 className="mt-1 font-headline text-headline-md">
            Order {order.orderNo} · {order.storeId.name}
          </h2>
        </div>
        <StatusBadge status={order.status} />
      </div>
      {order.status === "cancelled" ? (
        <p className="mt-5 rounded-md bg-light-surface-container px-4 py-3 text-body-md text-light-on-surface-variant">
          This order was cancelled.
        </p>
      ) : (
        <ol className="mt-6 grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 lg:grid-cols-6">
          {milestones.map((milestone, index) => {
            const complete =
              index < activeIndex || order.status === "delivered";
            const current = index === activeIndex;
            return (
              <li
                key={milestone.status}
                aria-current={current ? "step" : undefined}
                className="flex flex-col items-center gap-2 text-center"
              >
                <span
                  className={`grid size-10 place-items-center rounded-full ${complete ? "bg-forest-green text-vivid-lime" : current ? "bg-vivid-lime text-on-vivid-lime ring-4 ring-botanical-tint" : "border border-light-outline-variant bg-light-surface text-light-on-surface-variant"}`}
                >
                  <span
                    aria-hidden="true"
                    className="material-symbols-outlined"
                  >
                    {complete ? "check" : milestone.icon}
                  </span>
                </span>
                <span
                  className={`text-label-md ${complete || current ? "text-light-on-surface" : "text-light-on-surface-variant"}`}
                >
                  {milestone.label}
                </span>
                {current && (
                  <span className="text-label-sm text-light-primary">
                    Current
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
