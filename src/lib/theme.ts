export const THEME_STORAGE_KEY = 'ubdrift-theme'

/** Хөтчийн хаягийн мөрийн өнгө = header-ийн суурь (styles.css --color-bg) */
export const THEME_COLORS = { light: '#f3f4f5', dark: '#0b0c0e' } as const

export type Theme = keyof typeof THEME_COLORS

/**
 * <head>-д шууд ажиллах script: хадгалсан сонголтыг хуудас зурагдахаас ӨМНӨ тавина
 * (эс бөгөөс dark сонгосон хүнд light хуудас анивчина). Анхны утга нь үргэлж light.
 */
export const THEME_INIT_SCRIPT = `try{if(localStorage.getItem('${THEME_STORAGE_KEY}')==='dark'){document.documentElement.dataset.theme='dark';document.querySelector('meta[name="theme-color"]')?.setAttribute('content','${THEME_COLORS.dark}')}}catch{}`

/** Хуудсанд горимыг тавина (хадгалахгүй). Зөвхөн хөтөч дээр дуудна. */
export function applyTheme(theme: Theme): void {
  document.documentElement.dataset.theme = theme
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLORS[theme])
}
