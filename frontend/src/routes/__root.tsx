import { Outlet, Link, createRootRoute, HeadContent, Scripts } from "@tanstack/react-router";
import { AppStoreProvider } from "@/context/AppStore";
import { Navbar } from "@/components/Navbar";
import { CartBar } from "@/components/CartBar";
import { Toaster } from "@/components/ui/sonner";

import appCss from "../styles.css?url";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="font-serif-italic text-7xl">404</h1>
        <h2 className="mt-4 text-xl font-semibold">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-full bg-terra px-5 py-2.5 text-sm font-semibold text-bone hover:bg-terra/90 transition-colors"
          >
            Back to menu
          </Link>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Hearth & Table — Slow-cooked food, delivered" },
      {
        name: "description",
        content:
          "Order slow-cooked mandi, kebabs and small plates from Hearth & Table — a warm, hand-crafted food ordering experience.",
      },
      { property: "og:title", content: "Hearth & Table" },
      { property: "og:description", content: "Slow-cooked food, delivered." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "stylesheet", href: appCss }],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
});

function RootShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  return (
    <AppStoreProvider>
      <div className="min-h-dvh flex flex-col bg-background">
        <Navbar />
        <main className="flex-1">
          <Outlet />
        </main>
        <CartBar />
        <Toaster />
      </div>
    </AppStoreProvider>
  );
}
