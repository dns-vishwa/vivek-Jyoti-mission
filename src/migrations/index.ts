import * as migration_20261223_132713_initial_cms from './20261223_132713_initial_cms';
import * as migration_20261223_133000_booking_guards from './20261223_133000_booking_guards';
import * as migration_20261223_133410_media_storage from './20261223_133410_media_storage';
import * as migration_20261223_141910_mission_website_content from './20261223_141910_mission_website_content';
import * as migration_20261223_144226_phase_two from './20261223_144226_phase_two';
import * as migration_20261223_145035_phase_two_navigation from './20261223_145035_phase_two_navigation';
import * as migration_20261223_145453_phase_two_controls from './20261223_145453_phase_two_controls';

export const migrations = [
  {
    up: migration_20261223_132713_initial_cms.up,
    down: migration_20261223_132713_initial_cms.down,
    name: '20261223_132713_initial_cms',
  },
  {
    up: migration_20261223_133000_booking_guards.up,
    down: migration_20261223_133000_booking_guards.down,
    name: '20261223_133000_booking_guards',
  },
  {
    up: migration_20261223_133410_media_storage.up,
    down: migration_20261223_133410_media_storage.down,
    name: '20261223_133410_media_storage',
  },
  {
    up: migration_20261223_141910_mission_website_content.up,
    down: migration_20261223_141910_mission_website_content.down,
    name: '20261223_141910_mission_website_content',
  },
  {
    up: migration_20261223_144226_phase_two.up,
    down: migration_20261223_144226_phase_two.down,
    name: '20261223_144226_phase_two',
  },
  {
    up: migration_20261223_145035_phase_two_navigation.up,
    down: migration_20261223_145035_phase_two_navigation.down,
    name: '20261223_145035_phase_two_navigation',
  },
  {
    up: migration_20261223_145453_phase_two_controls.up,
    down: migration_20261223_145453_phase_two_controls.down,
    name: '20261223_145453_phase_two_controls'
  },
];
