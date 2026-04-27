import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useStore } from "@/context/AppStore";
import { CATEGORIES } from "@/data/menu";
import { FoodCard } from "@/components/FoodCard";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Hearth & Table — Order slow-cooked food" },
      {
        name: "description",
        content: "Browse mandi, kebabs, starters and desserts. Slow-cooked, ready to deliver.",
      },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  const { menu } = useStore();
  const [active, setActive] = useState<string>(CATEGORIES[0]);

  const grouped = useMemo(() => {
    const map: Record<string, typeof menu> = {};
    for (const c of CATEGORIES) map[c] = [];
    for (const m of menu) {
      if (!map[m.category]) map[m.category] = [];
      map[m.category].push(m);
    }
    return map;
  }, [menu]);

  const categoriesWithItems = CATEGORIES.filter((c) => (grouped[c]?.length ?? 0) > 0);

  return (
    <>
      {/* Category pills */}
      <div className="sticky top-16 z-30 bg-bone/85 backdrop-blur-xl border-b border-border/40">
        <div className="max-w-6xl mx-auto px-2 sm:px-6 py-3 flex gap-2 overflow-x-auto no-scrollbar">
          {categoriesWithItems.map((c) => (
            <button
              key={c}
              onClick={() => {
                setActive(c);
                document.getElementById(`cat-${c}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
              }}
              className={`shrink-0 px-5 py-2 rounded-full text-xs sm:text-sm font-medium transition-colors ${
                active === c
                  ? "bg-stone text-bone"
                  : "bg-clay/40 text-stone hover:bg-clay/60"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <section className="max-w-6xl mx-auto px-5 sm:px-6 pt-10 pb-40">
        <div className="space-y-20">
          {categoriesWithItems.map((c) => (
            <div key={c} id={`cat-${c}`} className="scroll-mt-32">
              <div className="flex items-baseline justify-between mb-8">
                <h2 className="font-serif-italic text-2xl sm:text-3xl">{c}</h2>
                <span className="text-xs uppercase tracking-widest text-muted-foreground font-semibold">
                  {grouped[c].length} dishes
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
                {grouped[c].map((item) => (
                  <FoodCard key={item.id} item={item} />
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
