import * as migration_20261208_073011_initial from './20261208_073011_initial';
import * as migration_20261208_083820_media_storage_prefix from './20261208_083820_media_storage_prefix';
import * as migration_20261208_151324_photos_everywhere from './20261208_151324_photos_everywhere';
import * as migration_20261209_065926_header_logo from './20261209_065926_header_logo';

export const migrations = [
  {
    up: migration_20261208_073011_initial.up,
    down: migration_20261208_073011_initial.down,
    name: '20261208_073011_initial',
  },
  {
    up: migration_20261208_083820_media_storage_prefix.up,
    down: migration_20261208_083820_media_storage_prefix.down,
    name: '20261208_083820_media_storage_prefix',
  },
  {
    up: migration_20261208_151324_photos_everywhere.up,
    down: migration_20261208_151324_photos_everywhere.down,
    name: '20261208_151324_photos_everywhere',
  },
  {
    up: migration_20261209_065926_header_logo.up,
    down: migration_20261209_065926_header_logo.down,
    name: '20261209_065926_header_logo'
  },
];
