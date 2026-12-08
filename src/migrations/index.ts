import * as migration_20261208_070209_initial from './20261208_070209_initial';
import * as migration_20261208_071525_admin_roles from './20261208_071525_admin_roles';

export const migrations = [
  {
    up: migration_20261208_070209_initial.up,
    down: migration_20261208_070209_initial.down,
    name: '20261208_070209_initial',
  },
  {
    up: migration_20261208_071525_admin_roles.up,
    down: migration_20261208_071525_admin_roles.down,
    name: '20261208_071525_admin_roles'
  },
];
