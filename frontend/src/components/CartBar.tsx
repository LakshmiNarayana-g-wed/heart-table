import { useStore } from "@/context/AppStore";
import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

export function CartBar() {
  const { cartCount, cartTotal } = useStore();
  if (cartCount === 0) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 px-4 pb-4 sm:pb-6 pointer-events-none animate-slide-up">
      <div className="max-w-2xl mx-auto pointer-events-auto bg-stone text-bone rounded-[1.75rem] p-3 sm:p-4 flex items-center justify-between shadow-cart">
        <div className="flex items-center gap-4 sm:gap-5 ml-2 sm:ml-4">
          <div className="flex flex-col leading-tight">
            <span className="text-[10px] uppercase tracking-[0.18em] text-bone/50 font-semibold">Total</span>
            <span className="text-lg sm:text-xl font-semibold tabular-nums">${cartTotal.toFixed(2)}</span>
          </div>
          <div className="h-8 w-px bg-bone/20" />
          <div className="flex flex-col leading-tight">
            <span className="text-[10px] uppercase tracking-[0.18em] text-bone/50 font-semibold">Items</span>
            <span className="text-sm font-medium">{cartCount} selected</span>
          </div>
        </div>
        <Link
          to="/cart"
          className="bg-terra hover:bg-terra/90 active:scale-[0.98] transition-all px-5 sm:px-8 py-3 sm:py-3.5 rounded-[1.25rem] font-semibold text-xs sm:text-sm flex items-center gap-2 sm:gap-3 group"
        >
          <span>View cart</span>
          <span className="size-5 rounded-full border border-bone/30 grid place-items-center group-hover:translate-x-0.5 transition-transform">
            <ArrowRight className="size-3" />
          </span>
        </Link>
      </div>
    </div>
  );
}
