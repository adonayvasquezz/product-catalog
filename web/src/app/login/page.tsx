"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useEffect, useState } from "react";
import { Button, ErrorMessages, Field, inputClasses } from "@/components/ui";
import { api, errorMessages } from "@/lib/api";
import { saveToken, useSession } from "@/lib/session";

/** HU-03: login. El token queda en localStorage para mantener la sesión entre recargas. */
export default function LoginPage() {
  const router = useRouter();
  const session = useSession();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<string[]>([]);
  const [sending, setSending] = useState(false);

  // Con la sesión ya abierta, el login no tiene sentido.
  useEffect(() => {
    if (session) router.replace("/products");
  }, [session, router]);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setErrors([]);
    setSending(true);
    try {
      const { accessToken } = await api.login(username.trim(), password);
      saveToken(accessToken);
      router.replace("/products");
    } catch (error) {
      setErrors(errorMessages(error));
    } finally {
      setSending(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <form onSubmit={handleSubmit} className="flex w-full max-w-sm flex-col gap-4 rounded-lg bg-white p-8 shadow">
        <h1 className="text-xl font-semibold">Catálogo de Productos UPC</h1>
        <Field label="Usuario" htmlFor="username">
          <input
            id="username"
            type="email"
            autoComplete="username"
            required
            className={inputClasses}
            value={username}
            onChange={(event) => setUsername(event.target.value)}
          />
        </Field>
        <Field label="Contraseña" htmlFor="password">
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            required
            className={inputClasses}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </Field>
        <ErrorMessages messages={errors} />
        <Button type="submit" disabled={sending}>
          {sending ? "Ingresando…" : "Iniciar sesión"}
        </Button>
      </form>
    </main>
  );
}
