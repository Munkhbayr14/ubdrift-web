/** className-уудыг нэгтгэнэ (false/null/undefined-ийг алгасна). Давхцсан utility-г шийддэггүй. */
export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ')
}
