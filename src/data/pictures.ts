export interface FocalPan {
  startX: number;
  startY: number;
  endX: number;
  endY: number;
}

export interface HearthGlow {
  x: number;
  y: number;
  radiusX: number;
  radiusY: number;
  intensity: number;
}

export interface ChapterMeta {
  index: number;
  label: string;
  lines: [string, string];
  startPictureIndex: number;
  endPictureIndex: number;
}

export interface PictureMeta {
  id: number;
  index: number;
  title: string;
  subtitle: string;
  height: number; // meters above the canyon river
  chapterIndex: number;
  src: string;
  width: number;
  heightPx: number;
  aspect: number;
  pan: FocalPan;
  hearth: HearthGlow | null;
  snowAtmosphere: number;
}

export const CHAPTERS: ChapterMeta[] = [
  {
    index: 0,
    label: '01 · Утес каньона',
    lines: ['Архитектура', 'на грани'],
    startPictureIndex: 0,
    endPictureIndex: 0,
  },
  {
    index: 1,
    label: '02 · Гранд-салон',
    lines: ['Тепло над', 'долиной'],
    startPictureIndex: 1,
    endPictureIndex: 1,
  },
  {
    index: 2,
    label: '03 · Мастер-ярус',
    lines: ['Тишина', 'в скале'],
    startPictureIndex: 2,
    endPictureIndex: 2,
  },
  {
    index: 3,
    label: '04 · Кинозал в породе',
    lines: ['Убежище', 'внутри горы'],
    startPictureIndex: 3,
    endPictureIndex: 3,
  },
];

export const PICTURES: PictureMeta[] = [
  {
    id: 1,
    index: 0,
    title: 'Консольный фасад',
    subtitle: '6 ярусов в толще утеса',
    height: 420,
    chapterIndex: 0,
    src: './assets/aistudio/IMG_8864_73fd6ce1.png',
    width: 3168,
    heightPx: 1344,
    aspect: 3168 / 1344,
    pan: { startX: 0.52, startY: 0.5, endX: 0.585, endY: 0.51 },
    hearth: null,
    snowAtmosphere: 0.85,
  },
  {
    id: 2,
    index: 1,
    title: 'Гранд-салон',
    subtitle: 'Винтовая лестница и камин',
    height: 420,
    chapterIndex: 1,
    src: './assets/aistudio/IMG_8866_dc447b56.jpeg',
    width: 2752,
    heightPx: 1536,
    aspect: 2752 / 1536,
    pan: { startX: 0.48, startY: 0.52, endX: 0.55, endY: 0.5 },
    hearth: { x: 0.955, y: 0.675, radiusX: 0.11, radiusY: 0.16, intensity: 0.16 },
    snowAtmosphere: 0.25,
  },
  {
    id: 3,
    index: 2,
    title: 'Мастер-спальня',
    subtitle: 'Каменная купель и панорама',
    height: 428,
    chapterIndex: 2,
    src: './assets/aistudio/IMG_8870_23553fcc.jpeg',
    width: 2752,
    heightPx: 1536,
    aspect: 2752 / 1536,
    pan: { startX: 0.47, startY: 0.52, endX: 0.53, endY: 0.495 },
    hearth: { x: 0.378, y: 0.618, radiusX: 0.08, radiusY: 0.12, intensity: 0.15 },
    snowAtmosphere: 0.2,
  },
  {
    id: 4,
    index: 3,
    title: 'Приватный кинозал',
    subtitle: 'Скальная акустика и кедр',
    height: 424,
    chapterIndex: 3,
    src: './assets/aistudio/IMG_8998_7f49c337.jpeg',
    width: 2752,
    heightPx: 1536,
    aspect: 2752 / 1536,
    pan: { startX: 0.46, startY: 0.52, endX: 0.55, endY: 0.5 },
    hearth: null,
    snowAtmosphere: 0.18,
  },
];

export const RING_COUNT = PICTURES.length;
export const RULER_MAX_METERS = 480;

export function wrapIndex(i: number): number {
  return ((i % RING_COUNT) + RING_COUNT) % RING_COUNT;
}

export function getPictureUrl(index: number): string {
  return PICTURES[wrapIndex(index)].src;
}

export function getInterpolatedHeight(t: number): number {
  const k = Math.floor(t);
  const f = t - k;
  const h0 = PICTURES[wrapIndex(k)].height;
  const h1 = PICTURES[wrapIndex(k + 1)].height;
  const s = f * f * (3 - 2 * f);
  return h0 + (h1 - h0) * s;
}

export function getPrimaryPictureIndex(t: number): number {
  const k = Math.floor(t);
  const f = t - k;
  return wrapIndex(f >= 0.68 ? k + 1 : k);
}

export function getNextPictureIndex(t: number): number {
  return wrapIndex(getPrimaryPictureIndex(t) + 1);
}
