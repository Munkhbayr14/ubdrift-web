import type { DefaultServerCellComponentProps } from 'payload'

import { formatMoney } from '@/lib/format'

/** Жагсаалтад мөнгийг "1,250,000₮" гэж харуулна */
export function MoneyCell({ cellData }: DefaultServerCellComponentProps) {
  return typeof cellData === 'number' ? <span>{formatMoney(cellData)}</span> : null
}
