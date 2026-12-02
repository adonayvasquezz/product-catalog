"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { DeleteProductButton } from "@/components/DeleteProductButton";
import { Badge, ButtonLink, ErrorMessages } from "@/components/ui";
import { api, errorMessages } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { useSession } from "@/lib/session";
import type { Product } from "@/lib/types";

/** HU-02 #2 y HU-04 #2: detalle con toda la información. Si no existe, se muestra el 404 de la API. */
export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const isAdmin = useSession()?.role === "admin";
  const [product, setProduct] = useState<Product | null>(null);
  const [errors, setErrors] = useState<string[]>([]);

  useEffect(() => {
    api
      .getProduct(Number(id))
      .then(setProduct)
      .catch((error) => setErrors(errorMessages(error)));
  }, [id]);

  return (
    <section className="mx-auto flex max-w-3xl flex-col gap-5">
      <Link href="/products" className="text-sm text-blue-700 hover:underline">
        ← Volver al listado
      </Link>

      <ErrorMessages messages={errors} />

      {product && (
        <article className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          <header className="flex flex-wrap items-start justify-between gap-4 border-b border-gray-100 p-6">
            <div className="flex flex-col gap-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Producto #{product.id}</p>
              <h1 className="text-2xl font-semibold tracking-tight text-gray-900">
                {product.upcDescription ?? <span className="font-normal italic text-gray-400">Sin descripción</span>}
              </h1>
              <p className="font-mono text-sm text-gray-600">UPC {product.upcCode}</p>
              <div className="flex gap-2">
                <Badge tone="blue">{product.categoryCode}</Badge>
                <Badge>{product.subCategoryCode}</Badge>
              </div>
            </div>

            {isAdmin && (
              <div className="flex gap-2">
                <ButtonLink href={`/products/${product.id}/edit`} variant="secondary">
                  Editar
                </ButtonLink>
                <DeleteProductButton
                  product={product}
                  onDeleted={() => router.push("/products?mensaje=eliminado")}
                  onError={setErrors}
                />
              </div>
            )}
          </header>

          <dl className="grid gap-x-8 gap-y-6 p-6 sm:grid-cols-2">
            <Detail label="Categoría" value={product.categoryCode} />
            <Detail label="Subcategoría" value={product.subCategoryCode} />
            <Detail label="Fecha de alta" value={formatDate(product.dateAdded)} note={`por ${product.addedBy}`} />
            <Detail
              label="Última modificación"
              value={formatDate(product.updatedDate)}
              note={`por ${product.modifiedBy}`}
            />
          </dl>
        </article>
      )}
    </section>
  );
}

function Detail({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div className="flex flex-col gap-1">
      <dt className="text-xs font-semibold uppercase tracking-wide text-gray-500">{label}</dt>
      <dd className="text-sm text-gray-900">{value}</dd>
      {note && <dd className="text-xs text-gray-500">{note}</dd>}
    </div>
  );
}
