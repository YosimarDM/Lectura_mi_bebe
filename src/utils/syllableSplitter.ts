/**
 * Utilidad sencilla para dividir palabras en sílabas aproximadas en español
 * cuando los padres agregan palabras personalizadas de la familia.
 */
export function splitSpanishSyllablesApprox(word: string): string[] {
  const clean = word.trim().toLocaleUpperCase('es-CO');
  if (!clean) return [];
  if (clean.length <= 2) return [clean];

  const vowels = /[AEIOUÁÉÍÓÚÜ]/i;
  const result: string[] = [];
  let current = '';

  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    current += ch;

    if (vowels.test(ch)) {
      const next = clean[i + 1];
      const afterNext = clean[i + 2];

      if (!next) {
        result.push(current);
        current = '';
      } else if (!vowels.test(next) && afterNext && vowels.test(afterNext)) {
        // CV-CV boundary
        result.push(current);
        current = '';
      } else if (!vowels.test(next) && afterNext && !vowels.test(afterNext)) {
        // Keep inseparable clusters (BR, CR, DR, FR, GR, PR, TR, BL, CL, FL, GL, PL, CH, LL, RR)
        const pair = `${next}${afterNext}`;
        if (/^(BR|CR|DR|FR|GR|PR|TR|BL|CL|FL|GL|PL|CH|LL|RR)$/.test(pair)) {
          result.push(current);
          current = '';
        }
      }
    }
  }

  if (current) {
    if (result.length > 0 && !vowels.test(current)) {
      result[result.length - 1] += current;
    } else {
      result.push(current);
    }
  }

  return result;
}
