
import { BackgroundLayer, LayerType, ParticleSystemLayer, TextLayer, Bars3DLayer, Layer, ButterchurnLayer, LayerShadows } from "./types";

export const SAMPLE_AUDIO_URL = 'https://commondatastorage.googleapis.com/codeskulptor-demos/riceracer_assets/music/race1.ogg';

export const COLOR_PALETTES = {
  neon: ['#0f172a', '#312e81', '#4c1d95', '#ec4899'],
  sunset: ['#4a0404', '#9a3412', '#ea580c', '#fdba74'],
  ocean: ['#020617', '#0c4a6e', '#0284c7', '#38bdf8'],
  matrix: ['#022c22', '#14532d', '#16a34a', '#4ade80'],
  cyberpunk: ['#000000', '#ff0099', '#00ffcc', '#330033'],
  gold: ['#1c1917', '#78350f', '#d97706', '#fcd34d']
};

export const DEFAULT_LAYER_SHADOWS: LayerShadows = {
    drop: { enabled: false, color: '#000000', blur: 10, x: 5, y: 5 },
    inner: { enabled: false, color: '#000000', blur: 10, x: 5, y: 5 }
};

export const DEFAULT_BACKGROUND: BackgroundLayer = {
  id: 'bg-default',
  name: 'Background',
  type: LayerType.BACKGROUND,
  visible: true,
  reactivity: 0.05,
  opacity: 1,
  blendMode: 'source-over',
  bgType: 'mesh',
  color: '#0f172a',
  image: null,
  imageFit: 'cover',
  gradientColors: ['#0f172a', '#334155'],
  gradientDirection: 45,
  meshColors: COLOR_PALETTES.neon as [string, string, string, string],
  meshSpeed: 1.0,
  blurAmount: 0,
  blurBrightness: 1,
  blurOpacity: 1,
  scale: 1.0,
  filter: 'none',
  shadow: JSON.parse(JSON.stringify(DEFAULT_LAYER_SHADOWS))
};

export const DEFAULT_PARTICLES: ParticleSystemLayer = {
  id: 'particles-1',
  name: 'Star Field',
  type: LayerType.PARTICLES,
  visible: true,
  reactivity: 0.5,
  opacity: 0.8,
  blendMode: 'screen',
  count: 150,
  shape: 'circle',
  color: '#ffffff',
  colorMode: 'solid',
  minSize: 1,
  maxSize: 4,
  speed: 1,
  direction: 'down',
  depth3D: true,
  shadow: JSON.parse(JSON.stringify(DEFAULT_LAYER_SHADOWS))
};

export const DEFAULT_TEXT: TextLayer = {
  id: 'text-1',
  name: 'Title',
  type: LayerType.TEXT,
  visible: true,
  reactivity: 0.1,
  opacity: 1,
  blendMode: 'source-over',
  content: 'FATE VIZ',
  fontFamily: 'Orbitron',
  fontSize: 120,
  x: 50,
  y: 50,
  fillType: 'solid',
  color: '#ffffff',
  gradientColors: ['#ffffff', '#999999'],
  isOutline: false,
  animation: 'pulse',
  rotationX: 0,
  rotationY: 0,
  depth: 0,
  shadow: {
      drop: { enabled: true, color: '#d946ef', blur: 30, x: 5, y: 5 },
      inner: { enabled: false, color: '#000000', blur: 10, x: 2, y: 2 }
  }
};

export const DEFAULT_BARS: Bars3DLayer = {
    id: 'bars-3d',
    name: '3D Spectrum',
    type: LayerType.BARS_3D,
    visible: true,
    reactivity: 1.2,
    opacity: 1,
    blendMode: 'source-over',
    count: 32,
    barWidth: 20,
    spacing: 10,
    color: '#00ffff',
    gradientTop: '#ff00ff',
    maxHeight: 400,
    mode: 'linear',
    shadow: JSON.parse(JSON.stringify(DEFAULT_LAYER_SHADOWS))
};

// --- THEME PRESETS ---

const THEME_NEON_TOKYO: Layer[] = [
    { ...DEFAULT_BACKGROUND, id: 't1-bg', bgType: 'mesh', meshColors: COLOR_PALETTES.cyberpunk as any, meshSpeed: 2, blendMode: 'source-over' },
    { ...DEFAULT_BARS, id: 't1-bars', mode: 'ground', color: '#ff0099', gradientTop: '#00ffcc', count: 40, maxHeight: 300, blendMode: 'screen' },
    { ...DEFAULT_PARTICLES, id: 't1-part', count: 100, shape: 'line', color: '#00ffcc', speed: 4, direction: 'up', blendMode: 'overlay' },
    { ...DEFAULT_TEXT, id: 't1-txt', content: 'NEON TOKYO', fontFamily: 'Orbitron', color: '#ffffff', blendMode: 'source-over' }
];

const THEME_ZEN_GARDEN: Layer[] = [
    { ...DEFAULT_BACKGROUND, id: 't2-bg', bgType: 'gradient', gradientColors: ['#e2e8f0', '#cbd5e1'], blendMode: 'source-over' },
    { ...DEFAULT_BARS, id: 't2-bars', mode: 'circular', color: '#475569', gradientTop: '#0f172a', count: 64, maxHeight: 200, barWidth: 5, blendMode: 'multiply' },
    { ...DEFAULT_PARTICLES, id: 't2-part', count: 30, shape: 'circle', color: '#94a3b8', speed: 0.5, direction: 'random', blendMode: 'source-over' },
    { ...DEFAULT_TEXT, id: 't2-txt', content: 'ZEN', fontFamily: 'Playfair Display', color: '#1e293b', blendMode: 'multiply' }
];

const THEME_RETRO_SYNTH: Layer[] = [
    { ...DEFAULT_BACKGROUND, id: 't3-bg', bgType: 'image', image: 'https://images.unsplash.com/photo-1535478044878-3ed83d5456ef?q=80&w=1920', imageFit: 'cover', blurAmount: 2, blurBrightness: 0.7 } as any,
    { type: LayerType.BUTTERCHURN, id: 't3-butter', name: 'Trails', visible: true, opacity: 0.9, reactivity: 0, zoom: 1.01, rotate: 0.001, decay: 0.95, colorShift: 0, blendMode: 'screen', shadow: JSON.parse(JSON.stringify(DEFAULT_LAYER_SHADOWS)) } as ButterchurnLayer,
    { ...DEFAULT_BARS, id: 't3-bars', mode: 'line_bed', color: '#fcd34d', gradientTop: '#ea580c', count: 50, maxHeight: 400, blendMode: 'overlay' },
    { ...DEFAULT_TEXT, id: 't3-txt', content: 'SYNTHWAVE', fontFamily: 'Bebas Neue', fontSize: 150, fillType: 'gradient', gradientColors:['#fcd34d', '#ea580c'], isOutline: true, blendMode: 'source-over' }
];

const THEME_CONFETTI_PARTY: Layer[] = [
    { ...DEFAULT_BACKGROUND, id: 't4-bg', bgType: 'solid', color: '#000000' },
    { ...DEFAULT_BARS, id: 't4-confetti', mode: 'confetti', count: 200, color: '#ffffff', gradientTop: '#ffffff', maxHeight: 20, blendMode: 'overlay' },
    { ...DEFAULT_TEXT, id: 't4-txt', content: 'PARTY MODE', fontFamily: 'Lobster', color: '#ec4899', animation: 'shake', blendMode: 'source-over' }
];

export const PRESET_THEMES = [
    { name: 'Neon Tokyo', layers: THEME_NEON_TOKYO },
    { name: 'Zen Garden', layers: THEME_ZEN_GARDEN },
    { name: 'Retro Synth', layers: THEME_RETRO_SYNTH },
    { name: 'Confetti Party', layers: THEME_CONFETTI_PARTY }
];
