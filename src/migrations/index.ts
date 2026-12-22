import * as migration_20261125_140714 from './20261125_140714';
import * as migration_20261222_134929_elimo_parity_and_drafts from './20261222_134929_elimo_parity_and_drafts';

export const migrations = [
  {
    up: migration_20261125_140714.up,
    down: migration_20261125_140714.down,
    name: '20261125_140714',
  },
  {
    up: migration_20261222_134929_elimo_parity_and_drafts.up,
    down: migration_20261222_134929_elimo_parity_and_drafts.down,
    name: '20261222_134929_elimo_parity_and_drafts'
  },
];
