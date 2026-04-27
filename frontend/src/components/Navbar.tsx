import { Link, useLocation } from "@tanstack/react-router";
import { ShoppingBag, User, LogOut } from "lucide-react";
import { useStore } from "@/context/AppStore";
import { Button } from "@/components/ui/button";

export function Navbar() {
  const { cartCount, user, logout } = useStore();
  const loc = useLocation();
  const onAdmin = loc.pathname.startsWith("/admin");

  return (
    <nav className="sticky top-0 z-50 bg-bone/85 backdrop-blur-xl border-b border-border/60">
      <div className="max-w-6xl mx-auto px-5 sm:px-6 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3 group">
          <div className="size-9 rounded-full bg-terra grid place-items-center transition-transform group-hover:scale-105">
            <div className="size-3.5 rounded-full border-2 border-bone/50" />
          </div>
          <span className="font-serif-italic text-2xl tracking-tight">Hearth &amp; Table</span>
        </Link>

        <div className="flex items-center gap-2 sm:gap-3">
          {user?.isAdmin && !onAdmin && (
            <Link
              to="/admin"
              className="hidden sm:inline-flex text-xs font-semibold uppercase tracking-widest px-3 py-2 rounded-full bg-clay/40 hover:bg-clay/60 transition-colors"
            >
              Admin
            </Link>
          )}
          <Link
            to="/orders"
            className="hidden sm:inline-flex text-xs font-semibold uppercase tracking-widest px-3 py-2 rounded-full hover:bg-clay/40 transition-colors"
          >
            Orders
          </Link>

          {user ? (
            <div className="flex items-center gap-2">
              <div className="hidden md:flex flex-col items-end leading-tight mr-1">
                <span className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">Signed in</span>
                <span className="text-sm font-medium">{user.name}</span>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={logout}
                className="rounded-full hover:bg-clay/40"
                aria-label="Sign out"
              >
                <LogOut className="size-4" />
              </Button>
            </div>
          ) : (
            <Link
              to="/login"
              className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest px-3 py-2 rounded-full hover:bg-clay/40 transition-colors"
            >
              <User className="size-4" />
              <span className="hidden sm:inline">Sign in</span>
            </Link>
          )}

          <Link
            to="/cart"
            aria-label="Cart"
            className="relative size-11 rounded-full bg-clay/40 hover:bg-clay/60 grid place-items-center transition-colors"
          >
            <ShoppingBag className="size-4" />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 rounded-full bg-terra text-bone text-[10px] font-bold grid place-items-center border-2 border-bone tabular-nums animate-scale-in">
                {cartCount}
              </span>
            )}
          </Link>
        </div>
      </div>
    </nav>
  );
}
