"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Button } from "@/components/ui";
import { clearSession, useSession } from "@/lib/session";

/** Todas las pantallas de productos exigen sesión: sin token, se vuelve al login. */
export default function ProductsLayout({ children }: LayoutProps<"/products">) {
  const session = useSession();
  const router = useRouter();

  useEffect(() => {
    if (session === null) router.replace("/login");
  }, [session, router]);

  // undefined: todavía no se leyó la sesión; null: se está redirigiendo al login.
  if (!session) return null;

  function logout() {
    clearSession(); // HU-03 #6: el token se descarta
    router.replace("/login");
  }

  return (
    <div className="min-h-screen">
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3">
          <span className="font-semibold">Catálogo de Productos UPC</span>
          <div className="flex items-center gap-4 text-sm">
            <span className="text-gray-600">
              {session.email} ({session.role})
            </span>
            <Button variant="secondary" onClick={logout}>
              Cerrar sesión
            </Button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl p-6">{children}</main>
    </div>
  );
}
