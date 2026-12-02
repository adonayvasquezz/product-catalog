"use client";

import { type FormEvent, useEffect, useState } from "react";
import { api, errorMessages } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { type FieldErrors, type ProductFormValues, productFormSchema, toFieldErrors } from "@/lib/product-schema";
import type { Category, Product, ProductInput, SubCategory } from "@/lib/types";
import { Button, ButtonLink, ErrorMessages, Field, inputClasses } from "./ui";

/**
 * Formulario para crear y editar productos (HU-02). Valida antes de enviar, avisa si el UPC ya
 * existe y ofrece solo las subcategorías de la categoría elegida (HU-E3).
 */
export function ProductForm({
  initial,
  submitLabel,
  cancelHref,
  onSave,
}: {
  initial?: Product;
  submitLabel: string;
  cancelHref: string;
  onSave: (input: ProductInput) => Promise<void>;
}) {
  const [values, setValues] = useState<ProductFormValues>({
    upcCode: initial?.upcCode ?? "",
    upcDescription: initial?.upcDescription ?? "",
    categoryCode: initial?.categoryCode ?? "",
    subCategoryCode: initial?.subCategoryCode ?? "",
  });
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [errors, setErrors] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [subCategories, setSubCategories] = useState<SubCategory[]>([]);

  useEffect(() => {
    api
      .getCategories()
      .then(setCategories)
      .catch((error) => setErrors(errorMessages(error)));
  }, []);

  // HU-E3: al elegir una categoría se recargan sus subcategorías.
  useEffect(() => {
    if (!values.categoryCode) return;
    api
      .getSubCategories(values.categoryCode)
      .then(setSubCategories)
      .catch((error) => setErrors(errorMessages(error)));
  }, [values.categoryCode]);

  // Solo las de la categoría elegida, aunque todavía no llegue la respuesta de la nueva categoría.
  const options = subCategories.filter((sub) => sub.categoryCode === values.categoryCode);

  function setField(field: keyof ProductFormValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
  }

  function changeCategory(categoryCode: string) {
    // HU-E3: al cambiar la categoría se limpia la subcategoría elegida.
    setValues((current) => ({ ...current, categoryCode, subCategoryCode: "" }));
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setErrors([]);

    const result = productFormSchema.safeParse(values);
    if (!result.success) {
      setFieldErrors(toFieldErrors(result.error));
      return;
    }

    setSaving(true);
    try {
      // HU-02 #5: aviso rápido revisando el listado completo. La garantía final es el 409 de la API.
      const products = await api.getProducts();
      if (products.some((product) => product.upcCode === result.data.upcCode && product.id !== initial?.id)) {
        setFieldErrors({ upcCode: "Ya existe un producto con este UpcCode" });
        return;
      }
      setFieldErrors({});
      await onSave(result.data);
    } catch (error) {
      setErrors(errorMessages(error));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex max-w-xl flex-col gap-4 rounded-lg bg-white p-6 shadow">
      <Field label="UpcCode *" htmlFor="upcCode" error={fieldErrors.upcCode}>
        <input
          id="upcCode"
          inputMode="numeric"
          maxLength={12}
          className={inputClasses}
          value={values.upcCode}
          onChange={(event) => setField("upcCode", event.target.value)}
        />
      </Field>

      <Field label="UpcDescription" htmlFor="upcDescription" error={fieldErrors.upcDescription}>
        <input
          id="upcDescription"
          className={inputClasses}
          value={values.upcDescription}
          onChange={(event) => setField("upcDescription", event.target.value)}
        />
      </Field>

      <Field label="Categoría *" htmlFor="categoryCode" error={fieldErrors.categoryCode}>
        <select
          id="categoryCode"
          className={inputClasses}
          value={values.categoryCode}
          onChange={(event) => changeCategory(event.target.value)}
        >
          <option value="">Elige una categoría</option>
          {categories.map((category) => (
            <option key={category.code} value={category.code}>
              {category.code}
            </option>
          ))}
        </select>
      </Field>

      <Field label="SubCategoría *" htmlFor="subCategoryCode" error={fieldErrors.subCategoryCode}>
        <select
          id="subCategoryCode"
          className={inputClasses}
          value={values.subCategoryCode}
          disabled={!values.categoryCode}
          onChange={(event) => setField("subCategoryCode", event.target.value)}
        >
          <option value="">{values.categoryCode ? "Elige una subcategoría" : "Primero elige una categoría"}</option>
          {options.map((sub) => (
            <option key={sub.code} value={sub.code}>
              {sub.code}
            </option>
          ))}
        </select>
      </Field>

      {/* La auditoría la registra la API con tu usuario y la hora UTC (docs/decisiones/0025). */}
      {initial ? (
        <p className="text-xs text-gray-500">
          Alta: {formatDate(initial.dateAdded)} por {initial.addedBy}. Última modificación:{" "}
          {formatDate(initial.updatedDate)} por {initial.modifiedBy}. Al guardar se registra tu usuario y la hora actual.
        </p>
      ) : (
        <p className="text-xs text-gray-500">La fecha de alta y tu usuario se registran automáticamente al guardar.</p>
      )}

      <ErrorMessages messages={errors} />

      <div className="flex gap-2">
        <Button type="submit" disabled={saving}>
          {saving ? "Guardando…" : submitLabel}
        </Button>
        <ButtonLink href={cancelHref} variant="secondary">
          Cancelar
        </ButtonLink>
      </div>
    </form>
  );
}
