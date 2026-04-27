import { createFileRoute, Link } from "@tanstack/react-router";
import { useStore, type OrderStatus } from "@/context/AppStore";
import { Clock, Truck, CheckCircle2 } from "lucide-react";

export const Route = createFileRoute("/orders")({
  head: () => ({
    meta: [
      { title: "Your orders — Hearth & Table" },
      { name: "description", content: "Track your orders from kitchen to door." },
    ],
  }),
  component: OrdersPage,
});

const STAGES: OrderStatus[] = ["Preparing", "Out for delivery", "Delivered"];

function StatusIcon({ status }: { status: OrderStatus }) {
  if (status === "Preparing") return <Clock className="size-4" />;
  if (status === "Out for delivery") return <Truck className="size-4" />;
  return <CheckCircle2 className="size-4" />;
}

function OrdersPage() {
  const { orders, user, advanceOrder } = useStore();
  const visible = orders;

  return (
    <section className="max-w-3xl mx-auto px-5 sm:px-6 pt-10 pb-40">
      <h1 className="font-serif-italic text-4xl sm:text-5xl mb-8">Your orders</h1>

      {visible.length === 0 ? (
        <div className="rounded-3xl bg-card border border-border p-10 text-center shadow-soft">
          <p className="text-muted-foreground mb-6">No orders yet.</p>
          <Link
            to="/"
            className="inline-flex items-center gap-2 bg-terra text-bone px-5 py-2.5 rounded-full text-sm font-semibold hover:bg-terra/90 transition-colors"
          >
            Start an order
          </Link>
        </div>
      ) : (
        <ul className="space-y-5">
          {visible.map((o) => {
            const stageIdx = STAGES.indexOf(o.status);
            return (
              <li
                key={o.id}
                className="bg-card rounded-3xl border border-border shadow-soft p-5 sm:p-6 animate-fade-in"
              >
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div>
                    <div className="text-xs uppercase tracking-widest text-muted-foreground font-semibold">
                      Order
                    </div>
                    <div className="font-mono font-semibold">{o.id}</div>
                    <div className="text-xs text-muted-foreground mt-1">
                      {new Date(o.createdAt).toLocaleString()}
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-clay/50 text-stone text-xs font-semibold">
                    <StatusIcon status={o.status} />
                    {o.status}
                  </span>
                </div>

                {/* Tracker */}
                <div className="flex items-center gap-2 mb-5">
                  {STAGES.map((s, i) => (
                    <div key={s} className="flex-1 flex items-center gap-2">
                      <div
                        className={`h-1.5 flex-1 rounded-full transition-colors ${
                          i <= stageIdx ? "bg-terra" : "bg-muted"
                        }`}
                      />
                      {i < STAGES.length - 1 && <span className="size-1 rounded-full bg-transparent" />}
                    </div>
                  ))}
                </div>
                <div className="flex justify-between text-[10px] uppercase tracking-widest text-muted-foreground font-semibold -mt-3 mb-5">
                  {STAGES.map((s) => (
                    <span key={s} className={STAGES.indexOf(s) <= stageIdx ? "text-terra" : ""}>
                      {s}
                    </span>
                  ))}
                </div>

                <ul className="space-y-1.5 text-sm">
                  {o.lines.map(({ item, qty }) => (
                    <li key={item.id} className="flex justify-between">
                      <span>
                        <span className="text-muted-foreground tabular-nums">{qty}× </span>
                        {item.name}
                      </span>
                      <span className="tabular-nums">${(item.price * qty).toFixed(2)}</span>
                    </li>
                  ))}
                </ul>
                <div className="border-t border-border my-4" />
                <div className="flex justify-between font-semibold">
                  <span>Total</span>
                  <span className="tabular-nums text-terra">${o.total.toFixed(2)}</span>
                </div>

                {user?.isAdmin && o.status !== "Delivered" && (
                  <button
                    onClick={() => advanceOrder(o.id)}
                    className="mt-5 w-full text-xs uppercase tracking-widest font-semibold py-2.5 rounded-full bg-stone text-bone hover:bg-stone/90 transition-colors"
                  >
                    Advance to {STAGES[stageIdx + 1]}
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
