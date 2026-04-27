import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useStore, type OrderStatus } from "@/context/AppStore";
import { CATEGORIES } from "@/data/menu";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Trash2 } from "lucide-react";
import { z } from "zod";
import { toast } from "sonner";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Admin — Hearth & Table" },
      { name: "description", content: "Manage menu and orders." },
    ],
  }),
  component: AdminPage,
});

const itemSchema = z.object({
  name: z.string().trim().min(2).max(80),
  description: z.string().trim().min(2).max(200),
  price: z.coerce.number().min(0.5).max(999),
  category: z.enum(CATEGORIES),
  image: z.string().trim().url().or(z.string().trim().min(1)),
});

const STAGES: OrderStatus[] = ["Preparing", "Out for delivery", "Delivered"];

function AdminPage() {
  const { user, menu, addMenuItem, removeMenuItem, allOrders, advanceOrder } = useStore();
  const [form, setForm] = useState({
    name: "",
    description: "",
    price: "",
    category: CATEGORIES[0] as string,
    image: "https://picsum.photos/seed/new/800/1000",
  });
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (!user?.isAdmin) {
    return (
      <section className="max-w-md mx-auto px-5 pt-20 pb-40 text-center">
        <h1 className="font-serif-italic text-4xl mb-3">Admin only</h1>
        <p className="text-muted-foreground mb-6">
          Sign in with an admin account (email starting with{" "}
          <code className="font-mono">admin</code>).
        </p>
        <Link
          to="/login"
          className="inline-flex bg-terra text-bone px-5 py-2.5 rounded-full text-sm font-semibold hover:bg-terra/90 transition-colors"
        >
          Sign in
        </Link>
      </section>
    );
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const parsed = itemSchema.safeParse(form);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Invalid input");
      return;
    }
    try {
      setBusy(true);
      await addMenuItem({ ...parsed.data, signature: false });
      toast.success(`${parsed.data.name} added`);
      setForm({ ...form, name: "", description: "", price: "" });
    } catch (err) {
      setError((err as Error)?.message ?? "Failed to add item");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="max-w-5xl mx-auto px-5 sm:px-6 pt-10 pb-40 space-y-12">
      <header>
        <h1 className="font-serif-italic text-4xl sm:text-5xl">Admin</h1>
        <p className="text-muted-foreground mt-2">Manage menu items and order status.</p>
      </header>

      <div className="grid gap-10 lg:grid-cols-2">
        {/* Add item */}
        <div className="bg-card rounded-3xl border border-border p-6 shadow-soft">
          <h2 className="font-serif-italic text-2xl mb-5">Add menu item</h2>
          <form onSubmit={submit} className="space-y-4">
            <Field label="Name">
              <Input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                maxLength={80}
                required
              />
            </Field>
            <Field label="Description">
              <Input
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                maxLength={200}
                required
              />
            </Field>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Price ($)">
                <Input
                  type="number"
                  step="0.25"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  required
                />
              </Field>
              <Field label="Category">
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
            <Field label="Image URL">
              <Input
                value={form.image}
                onChange={(e) => setForm({ ...form, image: e.target.value })}
                required
              />
            </Field>

            {error && <p className="text-sm text-destructive">{error}</p>}

            <Button type="submit" disabled={busy} className="w-full h-11 rounded-full bg-terra hover:bg-terra/90 text-bone font-semibold">
              {busy ? "Adding…" : "Add item"}
            </Button>
          </form>
        </div>

        {/* Menu list */}
        <div className="bg-card rounded-3xl border border-border p-6 shadow-soft">
          <h2 className="font-serif-italic text-2xl mb-5">Current menu</h2>
          <ul className="space-y-2 max-h-[28rem] overflow-y-auto pr-1">
            {menu.map((m) => (
              <li
                key={m.id}
                className="flex items-center gap-3 p-2 rounded-xl hover:bg-muted/60 transition-colors"
              >
                <img src={m.image} alt={m.name} loading="lazy" width={48} height={48} className="size-12 rounded-lg object-cover" />
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-sm truncate">{m.name}</div>
                  <div className="text-xs text-muted-foreground">
                    {m.category} · ${m.price.toFixed(2)}
                  </div>
                </div>
                <button
                  onClick={() => {
                    removeMenuItem(m.id);
                    toast(`${m.name} removed`);
                  }}
                  className="size-9 grid place-items-center rounded-full text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                  aria-label={`Remove ${m.name}`}
                >
                  <Trash2 className="size-4" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Orders */}
      <div className="bg-card rounded-3xl border border-border p-6 shadow-soft">
        <h2 className="font-serif-italic text-2xl mb-5">All orders</h2>
        {allOrders.length === 0 ? (
          <p className="text-muted-foreground text-sm">No orders yet.</p>
        ) : (
          <ul className="space-y-3">
            {allOrders.map((o) => {
              const stageIdx = STAGES.indexOf(o.status);
              const next = STAGES[stageIdx + 1];
              return (
                <li
                  key={o.id}
                  className="flex flex-wrap items-center gap-4 p-4 rounded-2xl bg-muted/40 border border-border"
                >
                  <div className="font-mono font-semibold text-sm">{o.id}</div>
                  <div className="text-xs text-muted-foreground">{o.user}</div>
                  <div className="text-sm tabular-nums">${o.total.toFixed(2)}</div>
                  <span className="ml-auto text-xs font-semibold uppercase tracking-widest px-3 py-1 rounded-full bg-clay/50">
                    {o.status}
                  </span>
                  {next && (
                    <button
                      onClick={() => advanceOrder(o.id)}
                      className="text-xs font-semibold uppercase tracking-widest px-3 py-2 rounded-full bg-stone text-bone hover:bg-stone/90 transition-colors"
                    >
                      → {next}
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs uppercase tracking-widest text-muted-foreground font-semibold">{label}</Label>
      {children}
    </div>
  );
}
