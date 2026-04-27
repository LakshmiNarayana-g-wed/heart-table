import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useStore } from "@/context/AppStore";
import { Button } from "@/components/ui/button";
import { Minus, Plus, Trash2, ArrowRight } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/cart")({
  head: () => ({
    meta: [
      { title: "Your cart — Hearth & Table" },
      { name: "description", content: "Review your selections and checkout." },
    ],
  }),
  component: CartPage,
});

function CartPage() {
  const { cart, addToCart, decrement, removeFromCart, cartTotal, placeOrder, user } = useStore();
  const navigate = useNavigate();

  const subtotal = cartTotal;
  const delivery = cart.length > 0 ? 2.5 : 0;
  const total = subtotal + delivery;

  const handleCheckout = async () => {
    if (!user) {
      toast("Please sign in to checkout");
      navigate({ to: "/login" });
      return;
    }
    const order = await placeOrder();
    if (order) {
      toast.success(`Order ${order.id} placed`);
      navigate({ to: "/orders" });
    }
  };

  return (
    <section className="max-w-3xl mx-auto px-5 sm:px-6 pt-10 pb-40">
      <h1 className="font-serif-italic text-4xl sm:text-5xl mb-8">Your cart</h1>

      {cart.length === 0 ? (
        <div className="rounded-3xl bg-card border border-border p-10 text-center shadow-soft">
          <p className="text-muted-foreground mb-6">Your cart is empty.</p>
          <Link
            to="/"
            className="inline-flex items-center gap-2 bg-terra text-bone px-5 py-2.5 rounded-full text-sm font-semibold hover:bg-terra/90 transition-colors"
          >
            Browse the menu <ArrowRight className="size-4" />
          </Link>
        </div>
      ) : (
        <>
          <ul className="space-y-3">
            {cart.map(({ item, qty }) => (
              <li
                key={item.id}
                className="flex items-center gap-4 bg-card rounded-2xl p-3 sm:p-4 border border-border shadow-soft"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  loading="lazy"
                  width={96}
                  height={96}
                  className="size-20 sm:size-24 rounded-xl object-cover"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-start gap-3">
                    <h3 className="font-medium truncate">{item.name}</h3>
                    <span className="font-semibold tabular-nums text-terra">
                      ${(item.price * qty).toFixed(2)}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">${item.price.toFixed(2)} each</p>
                  <div className="mt-3 flex items-center justify-between">
                    <div className="flex items-center bg-muted rounded-full p-0.5">
                      <button
                        onClick={() => decrement(item.id)}
                        aria-label="Decrease"
                        className="size-8 grid place-items-center rounded-full hover:bg-clay/50 transition-colors"
                      >
                        <Minus className="size-3.5" />
                      </button>
                      <span className="w-7 text-center text-sm font-semibold tabular-nums">{qty}</span>
                      <button
                        onClick={() => addToCart(item.id)}
                        aria-label="Increase"
                        className="size-8 grid place-items-center rounded-full hover:bg-clay/50 transition-colors"
                      >
                        <Plus className="size-3.5" />
                      </button>
                    </div>
                    <button
                      onClick={() => removeFromCart(item.id)}
                      className="text-muted-foreground hover:text-destructive transition-colors p-2"
                      aria-label="Remove"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-8 rounded-2xl bg-card border border-border p-5 shadow-soft space-y-2">
            <Row label="Subtotal" value={subtotal} />
            <Row label="Delivery" value={delivery} />
            <div className="border-t border-border my-2" />
            <Row label="Total" value={total} bold />
          </div>

          <Button
            onClick={handleCheckout}
            className="mt-6 w-full h-14 rounded-full text-base bg-terra hover:bg-terra/90 text-bone font-semibold"
          >
            Checkout — ${total.toFixed(2)}
          </Button>
          <p className="text-xs text-muted-foreground text-center mt-3">
            Payments are mocked in this demo — no card required.
          </p>
        </>
      )}
    </section>
  );
}

function Row({ label, value, bold }: { label: string; value: number; bold?: boolean }) {
  return (
    <div className={`flex justify-between ${bold ? "text-base font-semibold" : "text-sm text-muted-foreground"}`}>
      <span>{label}</span>
      <span className="tabular-nums">${value.toFixed(2)}</span>
    </div>
  );
}
