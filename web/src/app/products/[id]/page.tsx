"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { DeleteProductButton } from "@/components/DeleteProductButton";
import { ButtonLink, ErrorMessages } from "@/components/ui";
import { api, errorMessages } from "@/lib/api";
import { formatUtc } from "@/lib/format";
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
    <section className="flex flex-col gap-4">
      <h1 className="text-xl font-semibold">Detalle del producto</h1>
      <ErrorMessages messages={errors} />

      {product && (
        <>
          <dl className="grid max-w-xl grid-cols-[max-content_1fr] gap-x-6 gap-y-2 rounded-lg bg-white p-6 text-sm shadow">
            <Row label="Id" value={String(product.id)} />
            <Row label="UpcCode" value={product.upcCode} />
            <Row label="UpcDescription" value={product.upcDescription ?? "—"} />
            <Row label="Categoría" value={product.categoryCode} />
            <Row label="SubCategoría" value={product.subCategoryCode} />
            <Row label="Fecha de alta" value={formatUtc(product.dateAdded)} />
            <Row label="Agregado por" value={product.addedBy} />
            <Row label="Fecha de modificación" value={formatUtc(product.updatedDate)} />
            <Row label="Modificado por" value={product.modifiedBy} />
          </dl>

          {isAdmin && (
            <div className="flex gap-2">
              <ButtonLink href={`/products/${product.id}/edit`}>Editar</ButtonLink>
              <DeleteProductButton
                product={product}
                onDeleted={() => router.push("/products?mensaje=eliminado")}
                onError={setErrors}
              />
            </div>
          )}
        </>
      )}

      <div>
        <ButtonLink href="/products" variant="secondary">
          Volver al listado
        </ButtonLink>
      </div>
    </section>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <>
      <dt className="font-medium text-gray-600">{label}</dt>
      <dd>{value}</dd>
    </>
  );
}
