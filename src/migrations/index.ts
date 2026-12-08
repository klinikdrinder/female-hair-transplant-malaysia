import * as migration_20261208_073011_initial from './20261208_073011_initial';
import * as migration_20261208_083820_media_storage_prefix from './20261208_083820_media_storage_prefix';

export const migrations = [
  {
    up: migration_20261208_073011_initial.up,
    down: migration_20261208_073011_initial.down,
    name: '20261208_073011_initial',
  },
  {
    up: migration_20261208_083820_media_storage_prefix.up,
    down: migration_20261208_083820_media_storage_prefix.down,
    name: '20261208_083820_media_storage_prefix'
  },
];
