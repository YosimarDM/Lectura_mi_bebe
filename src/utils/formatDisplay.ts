export function formatReadingText(text: string, uppercase: boolean): string {
  return uppercase ? text.toLocaleUpperCase('es-CO') : text;
}
