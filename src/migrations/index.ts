import * as migration_20260905_191441_initial_schema from './20260905_191441_initial_schema';
import * as migration_20260920_071811_add_speech_therapy from './20260920_071811_add_speech_therapy';
import * as migration_20260920_093354_add_gallery_page from './20260920_093354_add_gallery_page';
import * as migration_20260920_101531_add_media_image_sizes from './20260920_101531_add_media_image_sizes';

export const migrations = [
  {
    up: migration_20260905_191441_initial_schema.up,
    down: migration_20260905_191441_initial_schema.down,
    name: '20260905_191441_initial_schema',
  },
  {
    up: migration_20260920_071811_add_speech_therapy.up,
    down: migration_20260920_071811_add_speech_therapy.down,
    name: '20260920_071811_add_speech_therapy',
  },
  {
    up: migration_20260920_093354_add_gallery_page.up,
    down: migration_20260920_093354_add_gallery_page.down,
    name: '20260920_093354_add_gallery_page',
  },
  {
    up: migration_20260920_101531_add_media_image_sizes.up,
    down: migration_20260920_101531_add_media_image_sizes.down,
    name: '20260920_101531_add_media_image_sizes'
  },
];
