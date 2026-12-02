import { productInputSchema } from './products.schemas.js';

// HU-02 #4 y PDF §6: upcCode, categoryCode y subCategoryCode son obligatorios; el UPC tiene 12 dígitos.
describe('productInputSchema', () => {
  const valid = { upcCode: '010433218194', categoryCode: 'BEB', subCategoryCode: 'BEB-AGU' };

  it('acepta un producto con los tres campos obligatorios', () => {
    expect(productInputSchema.safeParse(valid).success).toBe(true);
  });

  it.each(['upcCode', 'categoryCode', 'subCategoryCode'] as const)('rechaza un producto sin %s', (field) => {
    const input: Record<string, string> = { ...valid };
    delete input[field];

    const result = productInputSchema.safeParse(input);

    expect(result.success).toBe(false);
    expect(result.error?.issues).toEqual([expect.objectContaining({ path: [field], message: 'es obligatorio' })]);
  });

  it('rechaza un campo obligatorio que solo tiene espacios', () => {
    const result = productInputSchema.safeParse({ ...valid, categoryCode: '   ' });
    expect(result.error?.issues[0]).toMatchObject({ path: ['categoryCode'], message: 'es obligatorio' });
  });

  it.each(['10433218194', '4.24E+11', '32871O122691', '0104332181940'])('rechaza el UPC "%s"', (upcCode) => {
    const result = productInputSchema.safeParse({ ...valid, upcCode });
    expect(result.error?.issues[0]).toMatchObject({ path: ['upcCode'], message: 'debe tener exactamente 12 dígitos' });
  });

  it('conserva los ceros a la izquierda del UPC', () => {
    expect(productInputSchema.parse(valid).upcCode).toBe('010433218194');
  });

  it('convierte una descripción vacía en null y descarta los campos desconocidos', () => {
    const parsed = productInputSchema.parse({ ...valid, upcDescription: '  ', addedBy: 'otro' });
    expect(parsed).toEqual({ ...valid, upcDescription: null });
  });
});
