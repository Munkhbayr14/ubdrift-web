import * as migration_20260918_151419_initial from './20260918_151419_initial';
import * as migration_20261211_110916_shop_collections from './20261211_110916_shop_collections';
import * as migration_20261212_030509_order_qpay_invoice from './20261212_030509_order_qpay_invoice';
import * as migration_20261212_161902_home_page from './20261212_161902_home_page';
import * as migration_20261214_051932_order_email_restock from './20261214_051932_order_email_restock';
import * as migration_20261214_123622_testimonial_status from './20261214_123622_testimonial_status';
import * as migration_20261222_041841_site_tagline from './20261222_041841_site_tagline';

export const migrations = [
  {
    up: migration_20260918_151419_initial.up,
    down: migration_20260918_151419_initial.down,
    name: '20260918_151419_initial',
  },
  {
    up: migration_20261211_110916_shop_collections.up,
    down: migration_20261211_110916_shop_collections.down,
    name: '20261211_110916_shop_collections',
  },
  {
    up: migration_20261212_030509_order_qpay_invoice.up,
    down: migration_20261212_030509_order_qpay_invoice.down,
    name: '20261212_030509_order_qpay_invoice',
  },
  {
    up: migration_20261212_161902_home_page.up,
    down: migration_20261212_161902_home_page.down,
    name: '20261212_161902_home_page',
  },
  {
    up: migration_20261214_051932_order_email_restock.up,
    down: migration_20261214_051932_order_email_restock.down,
    name: '20261214_051932_order_email_restock',
  },
  {
    up: migration_20261214_123622_testimonial_status.up,
    down: migration_20261214_123622_testimonial_status.down,
    name: '20261214_123622_testimonial_status',
  },
  {
    up: migration_20261222_041841_site_tagline.up,
    down: migration_20261222_041841_site_tagline.down,
    name: '20261222_041841_site_tagline'
  },
];
