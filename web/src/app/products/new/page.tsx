"use client";

import { useRouter } from "next/navigation";
import { AdminOnly } from "@/components/AdminOnly";
import { ProductForm } from "@/components/ProductForm";
import { api } from "@/lib/api";
import type { ProductInput } from "@/lib/types";

/** HU-02: registrar un producto. Al guardar, vuelve al listado con la confirmación. */
export default function NewProductPage() {
  const router = useRouter();

  async function create(input: ProductInput) {
    await api.createProduct(input);
    router.push("/products?mensaje=creado");
  }

  return (
    <section className="flex flex-col gap-4">
      <h1 className="text-xl font-semibold">Nuevo producto</h1>
      <AdminOnly>
        <ProductForm submitLabel="Crear producto" cancelHref="/products" onSave={create} />
      </AdminOnly>
    </section>
  );
}
