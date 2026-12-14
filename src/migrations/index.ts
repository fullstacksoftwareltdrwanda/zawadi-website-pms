import * as migration_20261125_140714 from './20261125_140714';

export const migrations = [
  {
    up: migration_20261125_140714.up,
    down: migration_20261125_140714.down,
    name: '20261125_140714'
  },
];
