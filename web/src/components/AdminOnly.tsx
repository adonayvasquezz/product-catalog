"use client";

import type { ReactNode } from "react";
import { useSession } from "@/lib/session";
import { ButtonLink } from "./ui";

/**
 * Muestra su contenido solo al admin (HU-04 #3). Es solo para la interfaz:
 * la API rechaza igualmente con 403 cualquier escritura del manager.
 */
export function AdminOnly({ children }: { children: ReactNode }) {
  const session = useSession();
  if (session?.role === "admin") return children;
  return (
    <div className="flex flex-col items-start gap-3">
      <p className="text-sm text-gray-700">Esta acción solo está disponible para el rol admin.</p>
      <ButtonLink href="/products" variant="secondary">
        Volver al listado
      </ButtonLink>
    </div>
  );
}
