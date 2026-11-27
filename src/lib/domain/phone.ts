export const HAITI_COUNTRY_CODE = "509";

export function normalizeHaitianPhone(input: string): string | null {
  const digits = input.replace(/\D/g, "");
  const localDigits =
    digits.length === 11 && digits.startsWith(HAITI_COUNTRY_CODE)
      ? digits.slice(3)
      : digits.length === 8
        ? digits
        : null;

  if (!localDigits || !/^[23489]\d{7}$/.test(localDigits)) {
    return null;
  }

  return `+${HAITI_COUNTRY_CODE}${localDigits}`;
}

export function isValidHaitianPhone(input: string): boolean {
  return normalizeHaitianPhone(input) !== null;
}
