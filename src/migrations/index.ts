import * as migration_20261208_070209_initial from './20261208_070209_initial';

export const migrations = [
  {
    up: migration_20261208_070209_initial.up,
    down: migration_20261208_070209_initial.down,
    name: '20261208_070209_initial'
  },
];
