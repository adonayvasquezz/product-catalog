"use client";

import { useEffect, useState } from "react";
import { ErrorMessages } from "@/components/ui";
import { api, errorMessages } from "@/lib/api";
import type { Product } from "@/lib/types";

/** Listado de productos. En el hito 6 se convierte en la tabla completa (HU-02 #1). */
export default function ProductsPage() {
  const [products, setProducts] = useState<Product[] | null>(null);
  const [errors, setErrors] = useState<string[]>([]);

  useEffect(() => {
    api
      .getProducts()
      .then(setProducts)
      .catch((error) => setErrors(errorMessages(error)));
  }, []);

  return (
    <section className="flex flex-col gap-4">
      <h1 className="text-xl font-semibold">Productos</h1>
      <ErrorMessages messages={errors} />
      {products && <p className="text-sm text-gray-600">{products.length} productos en el catálogo.</p>}
    </section>
  );
}
