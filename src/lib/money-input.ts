/** Триллионоос доош: JS-ийн бүхэл тоон нарийвчлалд хангалттай багтана */
const MAX_DIGITS = 12

/** Admin-ы бичсэн эсвэл хуулж тавьсан дүн → бүхэл ₮. "1,250,000₮" → 1250000, цифргүй бол null. */
export function parseMoneyInput(text: string): number | null {
  const digits = text
    // Мөнгө (".50")-г хаяна; эс бөгөөс "1250.50" нь 125050 болно
    .replace(/\.\d{0,2}\D*$/, '')
    .replace(/\D/g, '')
    .slice(0, MAX_DIGITS)
  return digits ? Number(digits) : null
}

export function countDigits(text: string): number {
  return text.replace(/\D/g, '').length
}

/** Таслалтай дүнд `count` дэх цифрийн яг ард байх курсорын байрлал */
export function caretAfterDigits(text: string, count: number): number {
  let caret = 0
  for (let seen = 0; caret < text.length && seen < count; caret++) {
    if (/\d/.test(text[caret])) seen++
  }
  return caret
}
