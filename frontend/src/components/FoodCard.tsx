import { useStore } from "@/context/AppStore";
import type { MenuItem } from "@/data/menu";
import { Minus, Plus } from "lucide-react";

export function FoodCard({ item }: { item: MenuItem }) {
  const { cart, addToCart, decrement } = useStore();
  const line = cart.find((l) => l.item.id === item.id);

  return (
    <article className="group">
      <div className="relative aspect-4/5 overflow-hidden rounded-[2rem] bg-clay/30 shadow-warm">
        <img
          src={item.image}
          alt={item.name}
          loading="lazy"
          width={800}
          height={1000}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
        />
        {item.signature && (
          <span className="absolute top-4 left-4 px-3 py-1 bg-bone/90 backdrop-blur-md rounded-full text-[10px] font-bold uppercase tracking-widest shadow-soft">
            Signature
          </span>
        )}
        <div className="absolute bottom-4 right-4">
          {line ? (
            <div className="flex items-center bg-stone text-bone rounded-full p-1 shadow-soft animate-scale-in">
              <button
                onClick={() => decrement(item.id)}
                className="size-10 grid place-items-center hover:bg-bone/10 rounded-full transition-colors"
                aria-label="Decrease"
              >
                <Minus className="size-4" />
              </button>
              <span className="w-7 text-center font-bold text-sm tabular-nums">{line.qty}</span>
              <button
                onClick={() => addToCart(item.id)}
                className="size-10 grid place-items-center hover:bg-bone/10 rounded-full transition-colors"
                aria-label="Increase"
              >
                <Plus className="size-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => addToCart(item.id)}
              className="size-12 bg-bone rounded-full grid place-items-center shadow-soft hover:scale-110 active:scale-95 transition-transform"
              aria-label={`Add ${item.name}`}
            >
              <Plus className="size-5 text-terra" />
            </button>
          )}
        </div>
      </div>
      <div className="mt-5 flex justify-between items-start gap-4">
        <div className="min-w-0">
          <h3 className="text-base sm:text-lg font-medium tracking-tight group-hover:text-terra transition-colors">
            {item.name}
          </h3>
          <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{item.description}</p>
        </div>
        <span className="text-base sm:text-lg font-semibold tabular-nums text-terra shrink-0">
          ${item.price.toFixed(2)}
        </span>
      </div>
    </article>
  );
}
