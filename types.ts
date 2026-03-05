
export enum AppModel {
  FLASH = 'gemini-2.5-flash-image',
  PRO = 'gemini-3-pro-image-preview'
}

export type AspectRatio = '1:1' | '16:9' | '9:16';
export type ImageSize = '1K' | '2K' | '4K';

export type ImageType = 'generation' | 'edit' | 'batch';

export interface TextOverlay {
  text: string;
  color: string;
  size: 'small' | 'medium' | 'large';
  position: 'top' | 'center' | 'bottom';
  fontFamily: 'Inter' | 'Space Grotesk' | 'Playfair Display' | 'JetBrains Mono' | 'Anton';
}

export type ImageFilter = 'none' | 'grayscale' | 'sepia' | 'vintage' | 'neon' | 'warm' | 'cool' | 'dramatic' | 'technicolor' | 'pixelate' | 'invert';

export interface EditorState {
  overlay: TextOverlay;
  filter: ImageFilter;
  blur: number;
  sharpness: number;
  scale: number;
  crop: { x: number; y: number; width: number; height: number };
  noiseReduction: number;
  brightness: number;
  contrast: number;
  saturation: number;
  exposure: number;
}

export interface GeneratedImage {
  id: string;
  url: string;
  prompt: string;
  timestamp: number;
  model: AppModel;
  type: ImageType;
  aspectRatio: AspectRatio;
  size?: ImageSize;
  isBatchItem?: boolean;
}

export interface BatchItem {
  id: string;
  prompt: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  resultUrl?: string;
  error?: string;
}

export interface AppState {
  images: GeneratedImage[];
  historyIndex: number;
  isGenerating: boolean;
  error: string | null;
  selectedModel: AppModel;
  batchItems: BatchItem[];
  isBatchMode: boolean;
  aspectRatio: AspectRatio;
}

export type ExportFormat = 'png' | 'jpeg';
