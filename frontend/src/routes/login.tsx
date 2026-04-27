import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useStore } from "@/context/AppStore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { z } from "zod";
import { toast } from "sonner";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Sign in — Hearth & Table" },
      { name: "description", content: "Sign in or create an account to order." },
    ],
  }),
  component: LoginPage,
});

const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email").max(255),
  password: z.string().min(6, "Password must be at least 6 characters").max(100),
});

const registerSchema = loginSchema.extend({
  name: z.string().trim().min(2, "Name is too short").max(80),
});

function LoginPage() {
  const { login, register } = useStore();
  const navigate = useNavigate();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      if (mode === "register") {
        const parsed = registerSchema.safeParse({ name, email, password });
        if (!parsed.success) return setError(parsed.error.issues[0]?.message ?? "Invalid input");
        setBusy(true);
        await register(parsed.data.name, parsed.data.email, parsed.data.password);
        toast.success(`Welcome, ${parsed.data.name}`);
      } else {
        const parsed = loginSchema.safeParse({ email, password });
        if (!parsed.success) return setError(parsed.error.issues[0]?.message ?? "Invalid input");
        setBusy(true);
        await login(parsed.data.email, parsed.data.password);
        toast.success("Welcome back");
      }
      navigate({ to: "/" });
    } catch (err) {
      const msg =
        (err as { response?: { data?: { error?: string } } })?.response?.data?.error ||
        (err as Error)?.message ||
        "Authentication failed";
      setError(msg);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="max-w-md mx-auto px-5 sm:px-6 pt-16 pb-24">
      <h1 className="font-serif-italic text-4xl sm:text-5xl mb-2 text-center">
        {mode === "login" ? "Welcome back" : "Join the table"}
      </h1>
      <p className="text-center text-muted-foreground mb-8">
        {mode === "login" ? "Sign in to place orders." : "Create an account in seconds."}
      </p>

      <form
        onSubmit={submit}
        className="bg-card border border-border rounded-3xl p-6 sm:p-8 shadow-soft space-y-5"
      >
        {mode === "register" && (
          <div className="space-y-1.5">
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              maxLength={80}
              className="h-12 rounded-xl"
            />
          </div>
        )}
        <div className="space-y-1.5">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@hearth.table"
            maxLength={255}
            required
            className="h-12 rounded-xl"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            maxLength={100}
            required
            className="h-12 rounded-xl"
          />
          <p className="text-[11px] text-muted-foreground">
            Tip: register with an email starting with <code className="font-mono">admin</code> to get admin access (the backend grants this).
          </p>
        </div>

        {error && <p className="text-sm text-destructive">{error}</p>}

        <Button
          type="submit"
          disabled={busy}
          className="w-full h-12 rounded-full bg-terra hover:bg-terra/90 text-bone font-semibold"
        >
          {busy ? "Please wait…" : mode === "login" ? "Sign in" : "Create account"}
        </Button>

        <button
          type="button"
          onClick={() => {
            setMode(mode === "login" ? "register" : "login");
            setError(null);
          }}
          className="w-full text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          {mode === "login" ? "New here? Create an account" : "Already have an account? Sign in"}
        </button>
      </form>
    </section>
  );
}
