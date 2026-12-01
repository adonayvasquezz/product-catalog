// Reglas del UPC, compartidas por la carga del CSV y la API de productos.

/** El PDF exige exactamente 12 dígitos. La BD lo garantiza también con un CHECK (docs/decisiones/0012). */
export function isValidUpcFormat(upc: string): boolean {
  return /^\d{12}$/.test(upc);
}

/**
 * Dígito verificador UPC-A: el último dígito se calcula con los 11 anteriores.
 * Solo genera una advertencia en la carga; la API no lo exige (docs/decisiones/0018).
 */
export function hasValidUpcCheckDigit(upc: string): boolean {
  const digits = upc.split('').map(Number);
  const sum = digits
    .slice(0, 11)
    .reduce((total, digit, index) => total + digit * (index % 2 === 0 ? 3 : 1), 0);
  return (10 - (sum % 10)) % 10 === digits[11];
}
