export type FaceShape = 'oval' | 'round' | 'square' | 'oblong' | 'heart' | 'diamond';
export type LengthCategory = 'Very Short' | 'Short' | 'Medium' | 'Long';
export type HairstyleId =
  | 'HS01' | 'HS02' | 'HS03' | 'HS04' | 'HS05' | 'HS06' | 'HS07'
  | 'HS08' | 'HS09' | 'HS10' | 'HS11' | 'HS12' | 'HS13';

export const FACE_SHAPES: FaceShape[] = ['oval', 'round', 'square', 'oblong', 'heart', 'diamond'];
export const LENGTH_CATEGORIES: LengthCategory[] = ['Very Short', 'Short', 'Medium', 'Long'];

export const CATALOG: Record<HairstyleId, { name: string; length: LengthCategory }> = {
  HS01: { name: 'Buzz Cut', length: 'Very Short' },
  HS02: { name: 'Crew Cut', length: 'Very Short' },
  HS03: { name: 'High & Tight', length: 'Very Short' },
  HS04: { name: 'French Crop', length: 'Short' },
  HS05: { name: 'Classic Side Part', length: 'Short' },
  HS06: { name: 'Short Fringe / Caesar', length: 'Short' },
  HS07: { name: 'Pompadour', length: 'Medium' },
  HS08: { name: 'Quiff', length: 'Medium' },
  HS09: { name: 'Slick Back', length: 'Medium' },
  HS10: { name: 'Textured Shag / Mullet', length: 'Medium' },
  HS11: { name: 'Bro Flow', length: 'Long' },
  HS12: { name: 'Shoulder-Length Layers', length: 'Long' },
  HS13: { name: 'Man Bun / Tied Style', length: 'Long' },
};

type RecommendationMatrix = Record<FaceShape, Record<LengthCategory, HairstyleId[]>>;

const MATRIX: RecommendationMatrix = {
  oval: {
    'Very Short': ['HS01', 'HS02', 'HS03'],
    Short: ['HS04', 'HS05', 'HS06'],
    Medium: ['HS07', 'HS08', 'HS09', 'HS10'],
    Long: ['HS11', 'HS12', 'HS13'],
  },
  round: {
    'Very Short': ['HS02', 'HS03'],
    Short: ['HS05', 'HS04'],
    Medium: ['HS07', 'HS08', 'HS09'],
    Long: ['HS11', 'HS13'],
  },
  square: {
    'Very Short': ['HS01', 'HS02', 'HS03'],
    Short: ['HS04', 'HS05', 'HS06'],
    Medium: ['HS07', 'HS08', 'HS09'],
    Long: ['HS11', 'HS12'],
  },
  oblong: {
    'Very Short': ['HS02'],
    Short: ['HS04', 'HS05', 'HS06'],
    Medium: ['HS09', 'HS10'],
    Long: ['HS11', 'HS12'],
  },
  heart: {
    'Very Short': ['HS02'],
    Short: ['HS04', 'HS05', 'HS06'],
    Medium: ['HS08', 'HS10'],
    Long: ['HS11', 'HS12'],
  },
  diamond: {
    'Very Short': ['HS02'],
    Short: ['HS04', 'HS05', 'HS06'],
    Medium: ['HS08', 'HS10'],
    Long: ['HS11', 'HS12', 'HS13'],
  },
};

export function getRecommendations(faceShape: FaceShape, length: LengthCategory): HairstyleId[] {
  return MATRIX[faceShape][length] ?? [];
}
