import * as migration_20260918_151419_initial from './20260918_151419_initial';
import * as migration_20261211_110916_shop_collections from './20261211_110916_shop_collections';

export const migrations = [
  {
    up: migration_20260918_151419_initial.up,
    down: migration_20260918_151419_initial.down,
    name: '20260918_151419_initial',
  },
  {
    up: migration_20261211_110916_shop_collections.up,
    down: migration_20261211_110916_shop_collections.down,
    name: '20261211_110916_shop_collections'
  },
];
