// Piezas visuales base. Concentran las clases de Tailwind para no repetirlas en cada pantalla
// (docs/decisiones/0006). Para cambiar el aspecto de botones o campos en toda la app: aquí.
import Link from "next/link";
import type { ButtonHTMLAttributes, ComponentProps, ReactNode } from "react";

const BUTTON_VARIANTS = {
  primary: "bg-blue-700 text-white hover:bg-blue-800",
  secondary: "border border-gray-300 bg-white text-gray-800 hover:bg-gray-100",
  danger: "bg-red-600 text-white hover:bg-red-700",
};

type Variant = keyof typeof BUTTON_VARIANTS;

function buttonClasses(variant: Variant): string {
  return `inline-block rounded px-4 py-2 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-50 ${BUTTON_VARIANTS[variant]}`;
}

export function Button({
  variant = "primary",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return <button className={buttonClasses(variant)} {...props} />;
}

/** Enlace con aspecto de botón (p. ej. "Nuevo producto"). */
export function ButtonLink({ variant = "primary", ...props }: ComponentProps<typeof Link> & { variant?: Variant }) {
  return <Link className={buttonClasses(variant)} {...props} />;
}

export const inputClasses =
  "w-full rounded border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-600 focus:outline-none disabled:bg-gray-100";

/** Etiqueta + control + mensaje de error del campo. */
export function Field({ label, htmlFor, error, children }: { label: string; htmlFor: string; error?: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={htmlFor} className="text-sm font-medium text-gray-700">
        {label}
      </label>
      {children}
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
}

/** Confirmación de una acción (p. ej. "Producto creado."). */
export function SuccessMessage({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <div role="status" className="rounded border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
      {message}
    </div>
  );
}

/** Mensajes de error de una acción (p. ej. los que devuelve la API). */
export function ErrorMessages({ messages }: { messages: string[] }) {
  if (messages.length === 0) return null;
  return (
    <div role="alert" className="rounded border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
      {messages.map((message) => (
        <p key={message}>{message}</p>
      ))}
    </div>
  );
}
