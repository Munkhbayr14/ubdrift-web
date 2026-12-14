import { DEFAULT_SHOP_NAME } from '@/lib/shop-name'

import { HomeIcon } from './icons'
import styles from './Brand.module.css'

/** Нэвтрэх хуудасны лого */
export function LoginLogo() {
  return (
    <div className={styles.login}>
      <p className={styles.name}>
        {DEFAULT_SHOP_NAME}
        <span className={styles.dot} />
      </p>
      <p className={styles.caption}>Дэлгүүрийн удирдлага</p>
    </div>
  )
}

/** Дээд мөрний зам: "нүүр / Машинууд / …" */
export function HomeCrumb() {
  return <HomeIcon width="20" height="20" />
}
