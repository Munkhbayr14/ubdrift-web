import * as migration_20260918_151419_initial from './20260918_151419_initial';
import * as migration_20261211_110916_shop_collections from './20261211_110916_shop_collections';
import * as migration_20261212_030509_order_qpay_invoice from './20261212_030509_order_qpay_invoice';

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
    name: '20261212_030509_order_qpay_invoice'
  },
];
