import { withBase } from './edition';

export interface SumaksaeMotif {
  id: string;
  name: string;
  subtitle: string;
  row: number;
  col: number;
}

export const SUMAKSAE_SHEET_SRC = withBase('/assets/aistudio/IMG_1298_03c9a2e9.jpeg');

export const SUMAKSAE_MOTIFS: SumaksaeMotif[] = [
  {
    id: 'lotus-petal',
    name: '연화문 수막새',
    subtitle: '여덟 잎 겹선 연꽃',
    row: 0,
    col: 0,
  },
  {
    id: 'medallion',
    name: '고리 연화 수막새',
    subtitle: '위아래 둥근 고리 장식',
    row: 0,
    col: 1,
  },
  {
    id: 'hexagon',
    name: '육각 수막새',
    subtitle: '여섯 고리 육각 문양',
    row: 0,
    col: 2,
  },
  {
    id: 'octagon-lotus',
    name: '팔각 연꽃 수막새',
    subtitle: '여덟 면 맑은 연꽃',
    row: 1,
    col: 0,
  },
  {
    id: 'swirl-lotus',
    name: '곡엽 연꽃 수막새',
    subtitle: '둥글게 감긴 여섯 잎',
    row: 1,
    col: 1,
  },
  {
    id: 'geo-lotus',
    name: '기하 연화문 수막새',
    subtitle: '여덟 갈래 직선 연화',
    row: 2,
    col: 1,
  },
];

const COL_WINDOWS: ReadonlyArray<[number, number]> = [
  [0.04, 0.27],
  [0.27, 0.49],
  [0.49, 0.71],
  [0.71, 0.94],
];

const ROW_WINDOWS: ReadonlyArray<[number, number]> = [
  [0.02, 0.275],
  [0.345, 0.6],
  [0.67, 0.92],
];

const OUTPUT_SIZE = 220;
const INNER_FIT_SIZE = 184;

let cachedExtractionPromise: Promise<Record<string, string>> | null = null;

function getLuminance(data: Uint8ClampedArray, idx: number): number {
  return 0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2];
}

function loadSheetImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to load Sumaksae sprite sheet'));
    img.src = src;
  });
}

function extractSingleMotif(
  sheetData: ImageData,
  motif: SumaksaeMotif
): string {
  const { width, height, data } = sheetData;
  const [xStartRatio, xEndRatio] = COL_WINDOWS[motif.col] ?? COL_WINDOWS[0];
  const [yStartRatio, yEndRatio] = ROW_WINDOWS[motif.row] ?? ROW_WINDOWS[0];

  const sx0 = Math.max(0, Math.floor(width * xStartRatio));
  const sx1 = Math.min(width - 1, Math.ceil(width * xEndRatio));
  const sy0 = Math.max(0, Math.floor(height * yStartRatio));
  const sy1 = Math.min(height - 1, Math.ceil(height * yEndRatio));

  const stripW = sx1 - sx0 + 1;
  const stripH = sy1 - sy0 + 1;
  const rowThreshold = Math.floor(stripW * 0.45);
  const colThreshold = Math.floor(stripH * 0.45);

  // Locate thin gray square border to keep all interior motif details while discarding border lines
  let boxTop = sy0;
  let boxBottom = sy1;
  for (let y = sy0; y <= sy1; y++) {
    let count = 0;
    for (let x = sx0; x <= sx1; x++) {
      const idx = (y * width + x) * 4;
      if (getLuminance(data, idx) < 238) count++;
    }
    if (count >= rowThreshold) {
      boxTop = y;
      break;
    }
  }
  for (let y = sy1; y >= sy0; y--) {
    let count = 0;
    for (let x = sx0; x <= sx1; x++) {
      const idx = (y * width + x) * 4;
      if (getLuminance(data, idx) < 238) count++;
    }
    if (count >= rowThreshold) {
      boxBottom = y;
      break;
    }
  }

  let boxLeft = sx0;
  let boxRight = sx1;
  for (let x = sx0; x <= sx1; x++) {
    let count = 0;
    for (let y = sy0; y <= sy1; y++) {
      const idx = (y * width + x) * 4;
      if (getLuminance(data, idx) < 238) count++;
    }
    if (count >= colThreshold) {
      boxLeft = x;
      break;
    }
  }
  for (let x = sx1; x >= sx0; x--) {
    let count = 0;
    for (let y = sy0; y <= sy1; y++) {
      const idx = (y * width + x) * 4;
      if (getLuminance(data, idx) < 238) count++;
    }
    if (count >= colThreshold) {
      boxRight = x;
      break;
    }
  }

  const validBox = boxBottom - boxTop > 60 && boxRight - boxLeft > 60;
  const ix0 = validBox ? boxLeft + 3 : sx0 + 10;
  const ix1 = validBox ? boxRight - 3 : sx1 - 10;
  const iy0 = validBox ? boxTop + 3 : sy0 + 10;
  const iy1 = validBox ? boxBottom - 3 : sy1 - 10;

  let minX = ix1;
  let minY = iy1;
  let maxX = ix0;
  let maxY = iy0;

  for (let y = iy0; y <= iy1; y++) {
    for (let x = ix0; x <= ix1; x++) {
      const idx = (y * width + x) * 4;
      if (getLuminance(data, idx) < 175) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (minX >= maxX || minY >= maxY) {
    minX = ix0;
    minY = iy0;
    maxX = ix1;
    maxY = iy1;
  } else {
    minX = Math.max(ix0, minX - 2);
    minY = Math.max(iy0, minY - 2);
    maxX = Math.min(ix1, maxX + 2);
    maxY = Math.min(iy1, maxY + 2);
  }

  const cropW = maxX - minX + 1;
  const cropH = maxY - minY + 1;

  const cropCanvas = document.createElement('canvas');
  cropCanvas.width = cropW;
  cropCanvas.height = cropH;
  const cropCtx = cropCanvas.getContext('2d');
  if (!cropCtx) return '';

  const cropImgData = cropCtx.createImageData(cropW, cropH);
  const out = cropImgData.data;

  for (let y = 0; y < cropH; y++) {
    const srcY = minY + y;
    for (let x = 0; x < cropW; x++) {
      const srcX = minX + x;
      const srcIdx = (srcY * width + srcX) * 4;
      const dstIdx = (y * cropW + x) * 4;
      const lum = getLuminance(data, srcIdx);

      if (lum >= 200) {
        out[dstIdx + 3] = 0;
      } else {
        out[dstIdx] = 26;
        out[dstIdx + 1] = 25;
        out[dstIdx + 2] = 23;
        out[dstIdx + 3] = Math.min(255, Math.round(((205 - lum) / 95) * 255));
      }
    }
  }
  cropCtx.putImageData(cropImgData, 0, 0);

  const outCanvas = document.createElement('canvas');
  outCanvas.width = OUTPUT_SIZE;
  outCanvas.height = OUTPUT_SIZE;
  const outCtx = outCanvas.getContext('2d');
  if (!outCtx) return '';

  outCtx.imageSmoothingEnabled = true;
  outCtx.imageSmoothingQuality = 'high';

  const scale = Math.min(INNER_FIT_SIZE / cropW, INNER_FIT_SIZE / cropH);
  const drawW = cropW * scale;
  const drawH = cropH * scale;
  const offsetX = (OUTPUT_SIZE - drawW) / 2;
  const offsetY = (OUTPUT_SIZE - drawH) / 2;

  outCtx.drawImage(cropCanvas, offsetX, offsetY, drawW, drawH);
  return outCanvas.toDataURL('image/png');
}

export function extractSumaksaeGameMotifImages(): Promise<Record<string, string>> {
  if (cachedExtractionPromise) {
    return cachedExtractionPromise;
  }

  cachedExtractionPromise = loadSheetImage(SUMAKSAE_SHEET_SRC)
    .then((img) => {
      const sheetCanvas = document.createElement('canvas');
      sheetCanvas.width = img.naturalWidth;
      sheetCanvas.height = img.naturalHeight;
      const ctx = sheetCanvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) {
        return {};
      }
      ctx.drawImage(img, 0, 0);
      const sheetData = ctx.getImageData(0, 0, sheetCanvas.width, sheetCanvas.height);

      const map: Record<string, string> = {};
      for (const motif of SUMAKSAE_MOTIFS) {
        const dataUrl = extractSingleMotif(sheetData, motif);
        if (dataUrl) {
          map[motif.id] = dataUrl;
        }
      }
      return map;
    })
    .catch(() => ({}));

  return cachedExtractionPromise;
}
