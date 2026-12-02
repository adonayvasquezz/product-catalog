"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AdminOnly } from "@/components/AdminOnly";
import { ProductForm } from "@/components/ProductForm";
import { ErrorMessages } from "@/components/ui";
import { api, errorMessages } from "@/lib/api";
import type { Product, ProductInput } from "@/lib/types";

/** HU-02: editar un producto. Al guardar, vuelve al listado con la confirmación. */
export default function EditProductPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [product, setProduct] = useState<Product | null>(null);
  const [errors, setErrors] = useState<string[]>([]);

  useEffect(() => {
    api
      .getProduct(Number(id))
      .then(setProduct)
      .catch((error) => setErrors(errorMessages(error)));
  }, [id]);

  async function update(input: ProductInput) {
    await api.updateProduct(Number(id), input);
    router.push("/products?mensaje=actualizado");
  }

  return (
    <section className="flex flex-col gap-4">
      <h1 className="text-xl font-semibold">Editar producto</h1>
      <AdminOnly>
        <ErrorMessages messages={errors} />
        {product && (
          <ProductForm initial={product} submitLabel="Guardar cambios" cancelHref={`/products/${id}`} onSave={update} />
        )}
      </AdminOnly>
    </section>
  );
}
