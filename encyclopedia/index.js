import sains from './sains.js';
import matematik from './matematik.js';
import sejarah from './sejarah.js';
import geografi from './geografi.js';
import bahasa from './bahasa.js';
import teknologi from './teknologi.js';
import kesihatan from './kesihatan.js';
import alamSekitar from './alam-sekitar.js';

export const ENCYCLOPEDIA_CATEGORIES = [
  'Sains',
  'Matematik',
  'Sejarah',
  'Geografi',
  'Bahasa',
  'Teknologi',
  'Kesihatan',
  'Alam Sekitar',
];

export const ENCYCLOPEDIA = [
  ...sains,
  ...matematik,
  ...sejarah,
  ...geografi,
  ...bahasa,
  ...teknologi,
  ...kesihatan,
  ...alamSekitar,
];
