type LogLevel = 'info' | 'warn' | 'error'

/** Cloudflare Workers Logs-д шүүхэд амар JSON мөр. Нууц болон хувийн мэдээлэл бүү дамжуул. */
export function log(
  level: LogLevel,
  scope: string,
  msg: string,
  data: Record<string, unknown> = {},
): void {
  const line = JSON.stringify({ level, scope, msg, ...data })
  if (level === 'error') console.error(line)
  else if (level === 'warn') console.warn(line)
  else console.log(line)
}

/**
 * Алдааны шалтгаан, хувийн мэдээлэлгүй. DB-ийн алдаа (Drizzle) мессежийнхээ төгсгөлд "params:" гэж
 * бичих гэж байсан утгуудаа (нэр, утас, хаяг) нэмдэг тул хасаж, жинхэнэ шалтгааныг (cause) үлдээнэ.
 */
export function errorMessage(error: unknown): string {
  if (!(error instanceof Error)) return String(error)
  const message = error.message.split('\nparams:')[0]
  return error.cause ? `${message} (${errorMessage(error.cause)})` : message
}
