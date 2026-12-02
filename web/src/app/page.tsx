"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useSession } from "@/lib/session";

/** "/" solo redirige: al catálogo si hay sesión, al login si no. */
export default function HomePage() {
  const session = useSession();
  const router = useRouter();

  useEffect(() => {
    if (session !== undefined) router.replace(session ? "/products" : "/login");
  }, [session, router]);

  return null;
}
