"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";
import { DeleteProductButton } from "@/components/DeleteProductButton";
import { ButtonLink, ErrorMessages, SuccessMessage } from "@/components/ui";
import { api, errorMessages } from "@/lib/api";
import { formatUtc } from "@/lib/format";
import { useSession } from "@/lib/session";
import type { Product } from "@/lib/types";

/** Mensajes de confirmación que llegan en ?mensaje= tras crear, editar o eliminar (HU-02 #7). */
const NOTICES: Record<string, string> = {
  creado: "Producto creado.",
  actualizado: "Producto actualizado.",
  eliminado: "Producto eliminado.",
};

export default function ProductsPage() {
  // useSearchParams necesita un Suspense alrededor (documentación de Next 16).
  return (
    <Suspense>
      <ProductsList />
    </Suspense>
  );
}

/** HU-02 #1 y HU-04 #1: tabla con todos los productos. El manager no ve crear, editar ni eliminar. */
function ProductsList() {
  const isAdmin = useSession()?.role === "admin";
  const searchParams = useSearchParams();
  const [products, setProducts] = useState<Product[] | null>(null);
  const [notice, setNotice] = useState<string | null>(NOTICES[searchParams.get("mensaje") ?? ""] ?? null);
  const [errors, setErrors] = useState<string[]>([]);

  const load = useCallback(() => {
    api
      .getProducts()
      .then(setProducts)
      .catch((error) => setErrors(errorMessages(error)));
  }, []);

  useEffect(load, [load]);

  function handleDeleted() {
    setNotice(NOTICES.eliminado);
    load();
  }

  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Productos {products && <span className="text-gray-500">({products.length})</span>}</h1>
        {isAdmin && <ButtonLink href="/products/new">Nuevo producto</ButtonLink>}
      </div>

      <SuccessMessage message={notice} />
      <ErrorMessages messages={errors} />

      {!products && errors.length === 0 && <p className="text-sm text-gray-500">Cargando…</p>}

      {products && (
        <div className="overflow-x-auto rounded-lg bg-white shadow">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-gray-200 bg-gray-50 text-gray-600">
              <tr>
                <th className="px-4 py-3">UpcDescription</th>
                <th className="px-4 py-3">UpcCode</th>
                <th className="px-4 py-3">Categoría</th>
                <th className="px-4 py-3">SubCategoría</th>
                <th className="px-4 py-3">Fecha de alta</th>
                <th className="px-4 py-3">Fecha de modificación</th>
                <th className="px-4 py-3">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {products.map((product) => (
                <tr key={product.id} className="hover:bg-gray-50">
                  <td className="px-4 py-2">{product.upcDescription ?? <span className="text-gray-400">—</span>}</td>
                  <td className="px-4 py-2 font-mono">{product.upcCode}</td>
                  <td className="px-4 py-2">{product.categoryCode}</td>
                  <td className="px-4 py-2">{product.subCategoryCode}</td>
                  <td className="whitespace-nowrap px-4 py-2">{formatUtc(product.dateAdded)}</td>
                  <td className="whitespace-nowrap px-4 py-2">{formatUtc(product.updatedDate)}</td>
                  <td className="whitespace-nowrap px-4 py-2">
                    <div className="flex items-center gap-3">
                      <Link href={`/products/${product.id}`} className="text-blue-700 hover:underline">
                        Ver
                      </Link>
                      {isAdmin && (
                        <>
                          <Link href={`/products/${product.id}/edit`} className="text-blue-700 hover:underline">
                            Editar
                          </Link>
                          <DeleteProductButton product={product} onDeleted={handleDeleted} onError={setErrors} />
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
