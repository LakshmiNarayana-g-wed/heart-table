import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import {
  Auth,
  Cart as CartApi,
  Menu as MenuApi,
  Orders as OrdersApi,
  tokenStore,
  type ApiCartLine,
  type ApiMenuItem,
  type ApiOrder,
  type ApiOrderStatus,
  type ApiUser,
} from "@/lib/api";
import { toast } from "sonner";
import { MENU as LOCAL_MENU } from "@/data/menu";

// ---- Re-exports kept stable for existing pages
export type OrderStatus = ApiOrderStatus;
export type User = ApiUser;

// CartLine shape used by pages: { item: { id, name, price, image, ... }, qty }
export type CartLineView = {
  item: {
    id: string;
    name: string;
    price: number;
    description: string;
    category: string;
    image: string;
    signature?: boolean;
  };
  qty: number;
};

export type OrderView = {
  id: string;
  createdAt: string;
  lines: CartLineView[];
  total: number;
  status: OrderStatus;
  user: string;
};

export type MenuView = CartLineView["item"];

// Build a name → local image map so we can substitute placeholder URLs
const LOCAL_IMAGE_MAP: Record<string, string> = Object.fromEntries(
  LOCAL_MENU.map((m) => [m.name.toLowerCase(), m.image])
);

function isPlaceholderImage(url: string): boolean {
  // Detect picsum, lorempixel, placehold.it, unsplash-source, dummyimage, etc.
  return /picsum|lorempixel|placehold|dummyimage|via\.placeholder|unsplash\.com\/random/i.test(url);
}

function resolveImage(name: string, apiImage: string): string {
  if (!apiImage || isPlaceholderImage(apiImage)) {
    return LOCAL_IMAGE_MAP[name.toLowerCase()] ?? apiImage;
  }
  return apiImage;
}

function viewItem(m: ApiMenuItem): MenuView {
  return {
    id: m._id,
    name: m.name,
    description: m.description,
    price: m.price,
    category: m.category,
    image: resolveImage(m.name, m.image),
    signature: m.signature,
  };
}
function viewLine(l: ApiCartLine): CartLineView {
  return { item: viewItem(l.menu), qty: l.qty };
}
function viewOrder(o: ApiOrder): OrderView {
  return {
    id: o._id,
    createdAt: o.createdAt,
    lines: o.items.map((i) => ({ item: viewItem(i.menu), qty: i.qty })),
    total: o.total,
    status: o.status,
    user: typeof o.user === "string" ? o.user : o.user.email,
  };
}

type Store = {
  ready: boolean;
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;

  menu: MenuView[];
  refreshMenu: () => Promise<void>;
  addMenuItem: (m: Omit<ApiMenuItem, "_id">) => Promise<void>;
  removeMenuItem: (id: string) => Promise<void>;

  cart: CartLineView[];
  cartCount: number;
  cartTotal: number;
  addToCart: (id: string) => Promise<void>;
  decrement: (id: string) => Promise<void>;
  removeFromCart: (id: string) => Promise<void>;
  clearCart: () => Promise<void>;

  orders: OrderView[];
  allOrders: OrderView[];
  refreshOrders: () => Promise<void>;
  placeOrder: () => Promise<OrderView | null>;
  advanceOrder: (id: string) => Promise<void>;
};

const Ctx = createContext<Store | null>(null);

function handleErr(e: unknown, fallback: string) {
  const msg =
    (e as { response?: { data?: { error?: string } } })?.response?.data?.error ||
    (e as Error)?.message ||
    fallback;
  toast.error(msg);
}

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [menu, setMenu] = useState<MenuView[]>([]);
  const [cart, setCart] = useState<CartLineView[]>([]);
  const [orders, setOrders] = useState<OrderView[]>([]);
  const [allOrders, setAllOrders] = useState<OrderView[]>([]);
  const [offline, setOffline] = useState(false);

  const localMenuView: MenuView[] = useMemo(
    () =>
      LOCAL_MENU.map((m) => ({
        id: m.id,
        name: m.name,
        description: m.description,
        price: m.price,
        category: m.category,
        image: m.image,
        signature: m.signature,
      })),
    [],
  );

  const refreshMenu = useCallback(async () => {
    try {
      const data = await MenuApi.list();
      if (data.length === 0) {
        setMenu(localMenuView);
        setOffline(true);
      } else {
        setMenu(data.map(viewItem));
        setOffline(false);
      }
    } catch {
      // Backend unreachable — fall back to local demo menu so the UI works
      setMenu(localMenuView);
      setOffline(true);
    }
  }, [localMenuView]);

  const refreshCart = useCallback(async () => {
    try {
      const data = await CartApi.get();
      setCart(data.items.map(viewLine));
    } catch {
      setCart([]);
    }
  }, []);

  const refreshOrders = useCallback(async () => {
    try {
      const data = await OrdersApi.list();
      setOrders(data.map(viewOrder));
    } catch {
      setOrders([]);
    }
  }, []);

  const refreshAllOrders = useCallback(async () => {
    try {
      const data = await OrdersApi.listAll();
      setAllOrders(data.map(viewOrder));
    } catch {
      setAllOrders([]);
    }
  }, []);

  // Initial bootstrap
  useEffect(() => {
    (async () => {
      await refreshMenu();
      const token = tokenStore.get();
      if (token) {
        try {
          const u = await Auth.me();
          setUser(u);
          await refreshCart();
          await refreshOrders();
          if (u.isAdmin) await refreshAllOrders();
        } catch {
          tokenStore.clear();
        }
      }
      setReady(true);
    })();
  }, [refreshMenu, refreshCart, refreshOrders, refreshAllOrders]);

  const value: Store = useMemo(() => {
    const cartCount = cart.reduce((s, l) => s + l.qty, 0);
    const cartTotal = cart.reduce((s, l) => s + l.qty * l.item.price, 0);

    return {
      ready,
      user,

      login: async (email, password) => {
        const { token, user: u } = await Auth.login({ email, password });
        tokenStore.set(token);
        setUser(u);
        await refreshCart();
        await refreshOrders();
        if (u.isAdmin) await refreshAllOrders();
      },
      register: async (name, email, password) => {
        const { token, user: u } = await Auth.register({ name, email, password });
        tokenStore.set(token);
        setUser(u);
        await refreshCart();
        await refreshOrders();
      },
      logout: () => {
        tokenStore.clear();
        setUser(null);
        setCart([]);
        setOrders([]);
        setAllOrders([]);
      },

      menu,
      refreshMenu,
      addMenuItem: async (m) => {
        await MenuApi.create(m);
        await refreshMenu();
      },
      removeMenuItem: async (id) => {
        await MenuApi.remove(id);
        await refreshMenu();
      },

      cart,
      cartCount,
      cartTotal,
      addToCart: async (id) => {
        // Offline / no backend → local cart demo
        if (offline || !user) {
          const found = menu.find((m) => m.id === id);
          if (!found) return;
          setCart((prev) => {
            const ex = prev.find((l) => l.item.id === id);
            if (ex) return prev.map((l) => (l.item.id === id ? { ...l, qty: l.qty + 1 } : l));
            return [...prev, { item: found, qty: 1 }];
          });
          return;
        }
        try {
          const c = await CartApi.add(id);
          setCart(c.items.map(viewLine));
        } catch (e) {
          handleErr(e, "Could not add to cart");
        }
      },
      decrement: async (id) => {
        if (offline || !user) {
          setCart((prev) =>
            prev
              .map((l) => (l.item.id === id ? { ...l, qty: l.qty - 1 } : l))
              .filter((l) => l.qty > 0),
          );
          return;
        }
        try {
          const c = await CartApi.decrement(id);
          setCart(c.items.map(viewLine));
        } catch (e) {
          handleErr(e, "Could not update cart");
        }
      },
      removeFromCart: async (id) => {
        if (offline || !user) {
          setCart((prev) => prev.filter((l) => l.item.id !== id));
          return;
        }
        try {
          const c = await CartApi.remove(id);
          setCart(c.items.map(viewLine));
        } catch (e) {
          handleErr(e, "Could not remove item");
        }
      },
      clearCart: async () => {
        if (offline || !user) {
          setCart([]);
          return;
        }
        try {
          const c = await CartApi.clear();
          setCart(c.items.map(viewLine));
        } catch (e) {
          handleErr(e, "Could not clear cart");
        }
      },

      orders,
      allOrders,
      refreshOrders,
      placeOrder: async () => {
        try {
          const o = await OrdersApi.place();
          await refreshOrders();
          await refreshCart();
          return viewOrder(o);
        } catch (e) {
          handleErr(e, "Could not place order");
          return null;
        }
      },
      advanceOrder: async (id) => {
        try {
          await OrdersApi.advance(id);
          await refreshOrders();
          if (user?.isAdmin) await refreshAllOrders();
        } catch (e) {
          handleErr(e, "Could not advance order");
        }
      },
    };
  }, [ready, user, menu, cart, orders, allOrders, offline, refreshMenu, refreshCart, refreshOrders, refreshAllOrders]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useStore must be used inside AppStoreProvider");
  return v;
}
