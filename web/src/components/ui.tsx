// Piezas visuales base. Concentran las clases de Tailwind para no repetirlas en cada pantalla
// (docs/decisiones/0006). Para cambiar el aspecto de botones o campos en toda la app: aquí.
import Link from "next/link";
import type { ButtonHTMLAttributes, ComponentProps, ReactNode } from "react";

const BUTTON_VARIANTS = {
  primary: "bg-blue-700 text-white shadow-sm hover:bg-blue-800",
  secondary: "border border-gray-300 bg-white text-gray-800 shadow-sm hover:bg-gray-50",
  danger: "bg-red-600 text-white shadow-sm hover:bg-red-700",
  outline: "border border-blue-600 bg-white text-blue-700 hover:bg-blue-50",
  /** Acciones discretas, p. ej. dentro de una tabla. */
  ghost: "text-blue-700 hover:bg-blue-50",
  ghostDanger: "text-red-600 hover:bg-red-50",
};

const BUTTON_SIZES = {
  md: "px-4 py-2 text-sm",
  sm: "px-3.5 py-1 text-xs",
};

type Variant = keyof typeof BUTTON_VARIANTS;
type Size = keyof typeof BUTTON_SIZES;

export interface ButtonStyle {
  variant?: Variant;
  size?: Size;
}

function buttonClasses({ variant = "primary", size = "md" }: ButtonStyle): string {
  // cursor-pointer: Tailwind 4 deja los <button> con el cursor normal.
  return `inline-flex cursor-pointer items-center justify-center rounded-md font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${BUTTON_SIZES[size]} ${BUTTON_VARIANTS[variant]}`;
}

export function Button({ variant, size, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & ButtonStyle) {
  return <button className={buttonClasses({ variant, size })} {...props} />;
}

/** Enlace con aspecto de botón (p. ej. "Nuevo producto"). */
export function ButtonLink({ variant, size, ...props }: ComponentProps<typeof Link> & ButtonStyle) {
  return <Link className={buttonClasses({ variant, size })} {...props} />;
}

const BADGE_TONES = {
  blue: "bg-blue-50 text-blue-700 ring-blue-600/20",
  gray: "bg-gray-100 text-gray-700 ring-gray-500/20",
};

/** Etiqueta corta, p. ej. la categoría o la subcategoría de un producto. */
export function Badge({ tone = "gray", children }: { tone?: keyof typeof BADGE_TONES; children: ReactNode }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${BADGE_TONES[tone]}`}>
      {children}
    </span>
  );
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
