"use client";

import { useState } from "react";
import { api, errorMessages } from "@/lib/api";
import type { Product } from "@/lib/types";
import { Button } from "./ui";

/** Elimina un producto pidiendo confirmación antes (HU-02 #8). Se usa en el listado y en el detalle. */
export function DeleteProductButton({
  product,
  onDeleted,
  onError,
}: {
  product: Product;
  onDeleted: () => void;
  onError: (messages: string[]) => void;
}) {
  const [deleting, setDeleting] = useState(false);

  async function handleClick() {
    const name = product.upcDescription ?? "sin descripción";
    if (!window.confirm(`¿Eliminar el producto ${product.upcCode} (${name})?`)) return;

    setDeleting(true);
    try {
      await api.deleteProduct(product.id);
      onDeleted();
    } catch (error) {
      onError(errorMessages(error));
      setDeleting(false);
    }
  }

  return (
    <Button variant="danger" onClick={handleClick} disabled={deleting}>
      {deleting ? "Eliminando…" : "Eliminar"}
    </Button>
  );
}
