const SETTINGS = '/admin/globals/site-settings'

/** Тохиргооны хуудасны яг тухайн хэсэг рүү. Payload талбар бүрт `field-<нэр>` id өгдөг. */
export const SETTINGS_LINKS = {
  brand: `${SETTINGS}#field-shopName`,
  contact: `${SETTINGS}#field-phone`,
  delivery: `${SETTINGS}#field-delivery`,
  announcement: `${SETTINGS}#field-announcementBar`,
  email: `${SETTINGS}#field-orderEmail`,
} as const
