/**
 * Formats a date in a language, as the Volto add-on's `intl.formatDate`
 * does. An unparsable value is shown as it is.
 *
 * @param value An ISO date or date and time.
 * @param locale A BCP 47 language tag such as `pt-BR`.
 * @param options The `Intl.DateTimeFormat` options.
 */
export function formatDate(
  value: string,
  locale: string,
  options: Intl.DateTimeFormatOptions,
): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  try {
    return new Intl.DateTimeFormat(locale, options).format(date);
  } catch {
    return new Intl.DateTimeFormat('en', options).format(date);
  }
}

/**
 * Formats a number with a unit, as `Intl.NumberFormat` does.
 *
 * @param value The number.
 * @param locale A BCP 47 language tag.
 * @param options The `Intl.NumberFormat` options.
 */
export function formatNumber(
  value: number,
  locale: string,
  options: Intl.NumberFormatOptions,
): string {
  try {
    return new Intl.NumberFormat(locale, options).format(value);
  } catch {
    return new Intl.NumberFormat('en', options).format(value);
  }
}
