import * as migration_20260905_191441_initial_schema from './20260905_191441_initial_schema';
import * as migration_20260920_071811_add_speech_therapy from './20260920_071811_add_speech_therapy';

export const migrations = [
  {
    up: migration_20260905_191441_initial_schema.up,
    down: migration_20260905_191441_initial_schema.down,
    name: '20260905_191441_initial_schema',
  },
  {
    up: migration_20260920_071811_add_speech_therapy.up,
    down: migration_20260920_071811_add_speech_therapy.down,
    name: '20260920_071811_add_speech_therapy'
  },
];
