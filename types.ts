
export enum LayerType {
  BACKGROUND = 'BACKGROUND',
  PARTICLES = 'PARTICLES',
  TEXT = 'TEXT',
  BARS_3D = 'BARS_3D',
  SPECTRUM = 'SPECTRUM',
  WAVEFORM = 'WAVEFORM',
  IMAGE_LOGO = 'IMAGE_LOGO',
  NOISE = 'NOISE',
  LYRICS = 'LYRICS',
  BUTTERCHURN = 'BUTTERCHURN'
}

export type BlendMode = 
  'source-over' | 'darken' | 'multiply' | 'color-burn' | 'lighten' | 'screen' | 
  'color-dodge' | 'overlay' | 'soft-light' | 'hard-light' | 'difference' | 
  'exclusion' | 'hue' | 'saturation' | 'color' | 'luminosity';

export interface ShadowSettings {
    enabled: boolean;
    color: string;
    blur: number;
    x: number;
    y: number;
}

export interface LayerShadows {
    drop: ShadowSettings;
    inner: ShadowSettings;
}

export interface BaseLayer {
  id: string;
  name: string;
  type: LayerType;
  visible: boolean;
  reactivity: number; // 0-1 scale
  opacity: number;
  blendMode: BlendMode;
  shadow: LayerShadows;
}

export type BackgroundType = 'solid' | 'image' | 'gradient' | 'mesh';

export interface BackgroundLayer extends BaseLayer {
  type: LayerType.BACKGROUND;
  bgType: BackgroundType;
  color: string;
  image: string | null;
  imageFit: 'cover' | 'contain' | 'stretch';
  gradientColors: [string, string];
  gradientDirection: number;
  meshColors: [string, string, string, string];
  meshSpeed: number;
  // Custom blur controls
  blurAmount: number;
  blurBrightness: number; // 0 to 2
  blurOpacity: number; // 0 to 1
  scale: number;
  filter?: string;
}

export interface ParticleSystemLayer extends BaseLayer {
  type: LayerType.PARTICLES;
  count: number;
  shape: 'circle' | 'square' | 'line' | 'star';
  color: string;
  colorMode: 'solid' | 'rainbow' | 'frequency';
  minSize: number;
  maxSize: number;
  speed: number;
  direction: 'up' | 'down' | 'spread' | 'random' | 'spiral';
  depth3D: boolean; 
}

export interface TextLayer extends BaseLayer {
  type: LayerType.TEXT;
  content: string;
  fontFamily: string; // No restriction, can be any string
  fontSize: number;
  x: number;
  y: number;
  fillType: 'solid' | 'gradient';
  color: string;
  gradientColors: [string, string]; // Could be expanded to more stops in future
  isOutline: boolean;
  animation: 'none' | 'pulse' | 'shake' | 'wave' | 'spin_3d' | 'fade' | 'flicker' | 'cut';
  rotationX: number;
  rotationY: number;
  depth: number;
}

export interface Bars3DLayer extends BaseLayer {
  type: LayerType.BARS_3D;
  count: number;
  barWidth: number;
  spacing: number;
  color: string;
  gradientTop: string;
  maxHeight: number;
  mode: 'linear' | 'circular' | 'ground' | 'wave' | 'confetti' | 'line_bed';
}

export interface SpectrumLayer extends BaseLayer {
  type: LayerType.SPECTRUM;
  style: 'line' | 'filled' | 'dots';
  color: string;
  smoothing: number;
  thickness: number;
  positionY: number; 
}

export interface ImageLayer extends BaseLayer {
  type: LayerType.IMAGE_LOGO;
  image: string | null;
  x: number;
  y: number;
  width: number;
  rotation: number;
  beatScale: number; 
  // Custom blur controls like background
  blurAmount: number;
  blurBrightness: number;
  blurOpacity: number;
}

export interface LyricsLayer extends BaseLayer {
    type: LayerType.LYRICS;
    textLines: string[];
    fontFamily: string;
    fontSize: number;
    color: string;
    y: number;
    mode: 'beat_switch' | 'scroll';
}

export interface ButterchurnLayer extends BaseLayer {
    type: LayerType.BUTTERCHURN;
    zoom: number; 
    rotate: number; 
    decay: number;
    colorShift: number;
}

export interface NoiseLayer extends BaseLayer {
    type: LayerType.NOISE;
    intensity: number;
    color: string;
}

export type Layer = BackgroundLayer | ParticleSystemLayer | TextLayer | Bars3DLayer | SpectrumLayer | ImageLayer | LyricsLayer | ButterchurnLayer | NoiseLayer;

export interface ExportSettings {
  width: number;
  height: number;
  fps: number;
  format: 'video/webm' | 'video/mp4';
  bitrate: number;
}

export interface ProjectState {
  name: string;
  layers: Layer[];
  selectedLayerId: string | null;
  audioUrl: string | null;
  exportSettings: ExportSettings;
}

export const DEFAULT_FONTS = ['Inter', 'Orbitron', 'Roboto Mono', 'Arial', 'Verdana', 'Montserrat', 'Pacifico', 'Bebas Neue', 'Lobster', 'Playfair Display', 'Exo 2'];
export const BLEND_MODES: BlendMode[] = [
    'source-over', 'darken', 'multiply', 'color-burn', 'lighten', 'screen', 
    'color-dodge', 'overlay', 'soft-light', 'hard-light', 'difference', 
    'exclusion', 'hue', 'saturation', 'color', 'luminosity'
];
