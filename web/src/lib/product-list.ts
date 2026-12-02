// Filtro y orden del listado de productos. Lógica pura: no toca la API ni la pantalla.
import type { Product } from "./types";

export type SortKey = "id" | "upcDescription" | "upcCode" | "categoryCode" | "subCategoryCode" | "dateAdded" | "updatedDate";

export interface ProductSort {
  key: SortKey;
  direction: "asc" | "desc";
}

/** Filtra por descripción o UPC, sin distinguir mayúsculas ni tildes ("jabon" encuentra "Jabón"). */
export function filterProducts(products: Product[], search: string): Product[] {
  const term = normalize(search.trim());
  if (!term) return products;
  return products.filter(
    (product) => normalize(product.upcDescription ?? "").includes(term) || product.upcCode.includes(term),
  );
}

/**
 * Ordena por la columna elegida. Los textos se comparan en español, sin distinguir mayúsculas;
 * las fechas ISO se ordenan bien como texto. Los productos sin descripción van siempre al final.
 */
export function sortProducts(products: Product[], { key, direction }: ProductSort): Product[] {
  return [...products].sort((a, b) => {
    const x = a[key];
    const y = b[key];
    if (x === y) return 0;
    if (x === null) return 1;
    if (y === null) return -1;
    const order =
      typeof x === "number" && typeof y === "number"
        ? x - y
        : String(x).localeCompare(String(y), "es", { numeric: true, sensitivity: "base" });
    return direction === "asc" ? order : -order;
  });
}

/** Clic en la misma columna: invierte el orden. En otra columna: ascendente. */
export function nextSort(current: ProductSort, key: SortKey): ProductSort {
  if (current.key !== key) return { key, direction: "asc" };
  return { key, direction: current.direction === "asc" ? "desc" : "asc" };
}

function normalize(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();
}
