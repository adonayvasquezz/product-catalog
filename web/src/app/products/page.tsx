"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";
import { DeleteProductButton } from "@/components/DeleteProductButton";
import { Badge, ButtonLink, ErrorMessages, inputClasses, SuccessMessage } from "@/components/ui";
import { api, errorMessages } from "@/lib/api";
import { formatDateParts } from "@/lib/format";
import { filterProducts, nextSort, type ProductSort, type SortKey, sortProducts } from "@/lib/product-list";
import { useSession } from "@/lib/session";
import type { Product } from "@/lib/types";

/** Mensajes de confirmación que llegan en ?mensaje= tras crear, editar o eliminar (HU-02 #7). */
const NOTICES: Record<string, string> = {
  creado: "Producto creado.",
  actualizado: "Producto actualizado.",
  eliminado: "Producto eliminado.",
};

/** Columnas ordenables de la tabla, en orden. */
const COLUMNS: { key: SortKey; label: string }[] = [
  { key: "id", label: "Id" },
  { key: "upcDescription", label: "Descripción" },
  { key: "upcCode", label: "Código UPC" },
  { key: "categoryCode", label: "Categoría" },
  { key: "subCategoryCode", label: "Subcategoría" },
  { key: "dateAdded", label: "Fecha de alta" },
  { key: "updatedDate", label: "Fecha de modificación" },
];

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
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<ProductSort>({ key: "id", direction: "asc" });

  const visible = products ? sortProducts(filterProducts(products, search), sort) : null;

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
    <section className="flex flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Productos</h1>
          <p className="text-sm text-gray-500">
            {!products && "Cargando productos…"}
            {products && visible?.length === products.length && `${products.length} productos en el catálogo`}
            {products && visible?.length !== products.length && `Mostrando ${visible?.length} de ${products.length} productos`}
          </p>
        </div>
        {isAdmin && <ButtonLink href="/products/new">+ Nuevo producto</ButtonLink>}
      </div>

      <SuccessMessage message={notice} />
      <ErrorMessages messages={errors} />

      {products && (
        <input
          type="search"
          aria-label="Buscar productos"
          placeholder="Buscar por descripción o código UPC…"
          className={`${inputClasses} max-w-md`}
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      )}

      {products && visible && (
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="border-b border-gray-200 bg-gray-50 text-xs font-semibold uppercase tracking-wide text-gray-500">
                <tr>
                  {COLUMNS.map((column) => (
                    <SortableHeader
                      key={column.key}
                      label={column.label}
                      active={sort.key === column.key}
                      direction={sort.direction}
                      onClick={() => setSort((current) => nextSort(current, column.key))}
                    />
                  ))}
                  <th className="px-4 py-3 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {visible.length === 0 && (
                  <tr>
                    <td colSpan={8} className="px-4 py-10 text-center text-sm text-gray-500">
                      Ningún producto coincide con «{search.trim()}».
                    </td>
                  </tr>
                )}
                {visible.map((product) => (
                  <tr key={product.id} className="transition-colors hover:bg-blue-50/40">
                    <td className="px-4 py-3 font-mono text-xs text-gray-500">{product.id}</td>
                    <td className="px-4 py-3">
                      <Link href={`/products/${product.id}`} className="font-medium text-gray-900 hover:text-blue-700">
                        {product.upcDescription ?? <span className="font-normal italic text-gray-400">Sin descripción</span>}
                      </Link>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-gray-600">{product.upcCode}</td>
                    <td className="px-4 py-3">
                      <Badge tone="blue">{product.categoryCode}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      <Badge>{product.subCategoryCode}</Badge>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <DateCell iso={product.dateAdded} />
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <DateCell iso={product.updatedDate} />
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <ButtonLink href={`/products/${product.id}`} variant="outline" size="sm">
                          Ver
                        </ButtonLink>
                        {isAdmin && (
                          <>
                            <ButtonLink href={`/products/${product.id}/edit`} variant="ghost" size="sm">
                              Editar
                            </ButtonLink>
                            <DeleteProductButton
                              product={product}
                              onDeleted={handleDeleted}
                              onError={setErrors}
                              variant="ghostDanger"
                              size="sm"
                            />
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}

/** Encabezado que ordena la tabla al hacer clic; la flecha indica la columna y el sentido activos. */
function SortableHeader({
  label,
  active,
  direction,
  onClick,
}: {
  label: string;
  active: boolean;
  direction: ProductSort["direction"];
  onClick: () => void;
}) {
  return (
    <th className="px-4 py-3" aria-sort={active ? (direction === "asc" ? "ascending" : "descending") : "none"}>
      <button
        type="button"
        onClick={onClick}
        className={`group -mx-2 -my-1 inline-flex cursor-pointer select-none items-center gap-1 rounded-md px-2 py-1 uppercase tracking-wide transition-colors hover:bg-gray-200/70 hover:text-gray-900 ${active ? "text-gray-900" : ""}`}
      >
        {label}
        <span aria-hidden className={active ? "text-blue-700" : "text-gray-300 group-hover:text-gray-500"}>
          {active && direction === "desc" ? "▼" : "▲"}
        </span>
      </button>
    </th>
  );
}

/** Fecha en dos líneas: el día y, debajo, la hora en UTC. */
function DateCell({ iso }: { iso: string }) {
  const { date, time } = formatDateParts(iso);
  return (
    <div className="flex flex-col">
      <span className="text-gray-900">{date}</span>
      <span className="text-xs text-gray-500">{time}</span>
    </div>
  );
}
