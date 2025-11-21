
import React, { useRef, useEffect } from 'react';
import { audioController } from '../services/audioService';
import { Layer, LayerType, ParticleSystemLayer, BackgroundLayer, TextLayer, Bars3DLayer, ImageLayer, LyricsLayer, ButterchurnLayer, NoiseLayer, ShadowSettings, LayerShadows } from '../types';

interface Props {
  layers: Layer[];
  isPlaying: boolean;
  audioRef: React.RefObject<HTMLAudioElement>;
  setCanvasRef: (ref: HTMLCanvasElement | null) => void;
  width?: number;
  height?: number;
  resetKey?: number; // New prop to force internal state clear
}

interface Particle {
  x: number;
  y: number;
  z: number;
  size: number;
  speedX: number;
  speedY: number;
  speedZ: number;
  hue: number;
  rotation: number;
  life: number;
}

const VisualizerCanvas: React.FC<Props> = ({ layers, isPlaying, audioRef, setCanvasRef, width = 1920, height = 1080, resetKey = 0 }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const requestRef = useRef<number | null>(null);
  const particlesRef = useRef<Map<string, Particle[]>>(new Map());
  const imageCache = useRef<Map<string, HTMLImageElement>>(new Map());
  const lastFrameRef = useRef<HTMLCanvasElement | null>(null);
  
  useEffect(() => {
    if (canvasRef.current) {
        setCanvasRef(canvasRef.current);
    }
    // Initialize last frame buffer
    if (!lastFrameRef.current) {
        lastFrameRef.current = document.createElement('canvas');
    }
  }, [setCanvasRef]);

  // --- MEMORY MANAGEMENT & RESET LOGIC ---
  useEffect(() => {
      // If resetKey changes, clear all particle memory to prevent ghosting/crashes
      particlesRef.current.clear();
      imageCache.current.clear(); // Clear image cache to free memory
      if (canvasRef.current) {
          const ctx = canvasRef.current.getContext('2d');
          ctx?.clearRect(0, 0, width, height);
      }
  }, [resetKey]);

  // --- Helper Functions ---
  const project3D = (x: number, y: number, z: number, canvasW: number, canvasH: number) => {
      const fov = 400;
      const scale = Math.max(0, fov / (fov + z));
      const x2d = x * scale + canvasW / 2;
      const y2d = y * scale + canvasH / 2;
      return { x: x2d, y: y2d, scale };
  };

  const getCachedImage = (src: string) => {
      if (!imageCache.current.has(src)) {
          const img = new Image();
          img.crossOrigin = "Anonymous"; // CRITICAL: Allows exporting canvas with external images
          img.src = src;
          imageCache.current.set(src, img);
      }
      return imageCache.current.get(src);
  };

  // --- Logic Updates ---
  useEffect(() => {
    layers.forEach(layer => {
      if (layer.type === LayerType.PARTICLES || (layer.type === LayerType.BARS_3D && layer.mode === 'confetti')) {
        const count = layer.count;
        
        // Check for shape change or massive count reduction to reset memory for this specific layer
        const currentParticles = particlesRef.current.get(layer.id);
        
        // Initialize if missing
        if (!currentParticles) {
           particlesRef.current.set(layer.id, []);
        }
        
        const particles = particlesRef.current.get(layer.id)!;
        
        // If count increased, add more
        if (particles.length < count) {
           for (let i = particles.length; i < count; i++) {
               particles.push({
                   x: (Math.random() - 0.5) * width * 2,
                   y: (Math.random() - 0.5) * height * 2,
                   z: Math.random() * 800,
                   size: Math.random() * 10 + 2,
                   speedX: (Math.random() - 0.5) * 2,
                   speedY: (Math.random() - 0.5) * 2,
                   speedZ: Math.random() * 2,
                   hue: Math.random() * 360,
                   rotation: Math.random() * 360,
                   life: 1
               });
           }
        } 
        // If count decreased significantly, splice
        else if (particles.length > count) {
            particles.splice(count);
        }
      }
    });
    
    // Clean up removed layers from memory
    const activeIds = new Set(layers.map(l => l.id));
    for (const id of particlesRef.current.keys()) {
        if (!activeIds.has(id)) {
            particlesRef.current.delete(id);
        }
    }

  }, [layers, width, height]);

  // --- Render Helpers ---

  const applyDropShadow = (ctx: CanvasRenderingContext2D, shadow?: LayerShadows) => {
      if (shadow && shadow.drop && shadow.drop.enabled) {
          ctx.shadowColor = shadow.drop.color;
          ctx.shadowBlur = shadow.drop.blur;
          ctx.shadowOffsetX = shadow.drop.x;
          ctx.shadowOffsetY = shadow.drop.y;
      } else {
          ctx.shadowColor = 'transparent';
          ctx.shadowBlur = 0;
          ctx.shadowOffsetX = 0;
          ctx.shadowOffsetY = 0;
      }
  };

  const drawInnerShadow = (ctx: CanvasRenderingContext2D, shadow: LayerShadows | undefined, drawShapeFn: () => void) => {
       if (shadow && shadow.inner && shadow.inner.enabled) {
           ctx.save();
           ctx.globalCompositeOperation = 'source-atop';
           ctx.shadowBlur = shadow.inner.blur;
           ctx.shadowColor = shadow.inner.color;
           ctx.shadowOffsetX = shadow.inner.x;
           ctx.shadowOffsetY = shadow.inner.y;
           
           ctx.translate(-shadow.inner.x, -shadow.inner.y); 
           drawShapeFn(); 
           
           ctx.restore();
           ctx.globalCompositeOperation = 'source-over'; 
       }
  };

  // --- Renderers ---

  const drawBackground = (ctx: CanvasRenderingContext2D, layer: BackgroundLayer, w: number, h: number, bass: number, time: number) => {
      ctx.save();
      ctx.globalAlpha = layer.opacity;
      
      const filters: string[] = [];
      if (layer.blurAmount > 0) filters.push(`blur(${layer.blurAmount}px)`);
      if (layer.blurBrightness !== 1) filters.push(`brightness(${layer.blurBrightness})`);
      if (layer.blurOpacity !== 1) filters.push(`opacity(${layer.blurOpacity})`);
      if (layer.filter && layer.filter !== 'none') filters.push(layer.filter);
      
      if (filters.length > 0) ctx.filter = filters.join(' ');

      if (layer.bgType === 'solid') {
          ctx.fillStyle = layer.color;
          ctx.fillRect(0, 0, w, h);
      } 
      else if (layer.bgType === 'gradient') {
          const angle = layer.gradientDirection * (Math.PI / 180);
          const cx = w/2, cy = h/2;
          const diag = Math.sqrt(w*w + h*h);
          const grad = ctx.createLinearGradient(
              cx - Math.cos(angle) * diag/2, cy - Math.sin(angle) * diag/2,
              cx + Math.cos(angle) * diag/2, cy + Math.sin(angle) * diag/2
          );
          grad.addColorStop(0, layer.gradientColors[0]);
          grad.addColorStop(1, layer.gradientColors[1]);
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, w, h);
      }
      else if (layer.bgType === 'mesh') {
          ctx.fillStyle = layer.meshColors[0];
          ctx.fillRect(0, 0, w, h);
          const drawBlob = (color: string, cx: number, cy: number, rBase: number, speedMulti: number) => {
              const moveX = Math.sin(time * 0.001 * speedMulti * layer.meshSpeed) * (w * 0.2);
              const moveY = Math.cos(time * 0.0012 * speedMulti * layer.meshSpeed) * (h * 0.2);
              const r = rBase * (1 + (bass/255) * 0.2 * layer.reactivity);
              const grad = ctx.createRadialGradient(cx + moveX, cy + moveY, 0, cx + moveX, cy + moveY, r);
              grad.addColorStop(0, color);
              grad.addColorStop(1, 'transparent');
              ctx.globalCompositeOperation = 'screen';
              ctx.fillStyle = grad;
              ctx.beginPath(); ctx.arc(cx + moveX, cy + moveY, r, 0, Math.PI*2); ctx.fill();
              ctx.globalCompositeOperation = 'source-over'; 
          };
          drawBlob(layer.meshColors[1], w*0.2, h*0.3, w*0.6, 1);
          drawBlob(layer.meshColors[2], w*0.8, h*0.7, w*0.7, 1.5);
          drawBlob(layer.meshColors[3], w*0.5, h*0.5, w*0.5, 2);
      }
      else if (layer.bgType === 'image' && layer.image) {
          const img = getCachedImage(layer.image);
          if (img && img.complete && img.naturalWidth > 0) {
             let dw = w, dh = h, dx = 0, dy = 0;
             if (layer.imageFit === 'contain') {
                 const scale = Math.min(w/img.width, h/img.height);
                 dw = img.width * scale; dh = img.height * scale;
                 dx = (w - dw)/2; dy = (h - dh)/2;
             } else if (layer.imageFit === 'cover') {
                 const scale = Math.max(w/img.width, h/img.height);
                 dw = img.width * scale; dh = img.height * scale;
                 dx = (w - dw)/2; dy = (h - dh)/2;
             }
             ctx.drawImage(img, dx, dy, dw, dh);
          }
      }
      ctx.restore();
  };

  const drawSpectrum3D = (ctx: CanvasRenderingContext2D, layer: Bars3DLayer, w: number, h: number, audioData: Uint8Array, bass: number) => {
      ctx.globalAlpha = layer.opacity;
      // NO SHADOW for bars/spectrum as requested
      ctx.shadowColor = 'transparent'; 
      
      const count = layer.count;
      
      if (layer.mode === 'wave') {
          const rows = 20;
          const cols = count;
          const spacingX = (w / cols) * 0.8;
          const spacingZ = 50;
          
          ctx.strokeStyle = layer.color;
          ctx.lineWidth = 2;
          ctx.beginPath();
          
          for (let z = 0; z < rows; z++) {
              for (let i = 0; i < cols; i++) {
                  const val = audioData[Math.floor((i / cols) * audioData.length)];
                  const yOffset = (val / 255) * layer.maxHeight * layer.reactivity;
                  const worldX = (i - cols/2) * spacingX * 2;
                  const worldY = 200 - yOffset; 
                  const worldZ = z * spacingZ;
                  
                  const proj = project3D(worldX, worldY, worldZ, w, h);
                  if (i === 0) ctx.moveTo(proj.x, proj.y);
                  else ctx.lineTo(proj.x, proj.y);
              }
          }
          ctx.stroke();
      } 
      else if (layer.mode === 'ground') {
          const speed = (Date.now() / 10) % 100;
          ctx.strokeStyle = layer.color;
          ctx.lineWidth = 2;
          
          for(let i=-10; i<=10; i++) {
               const x = i * 100;
               const p1 = project3D(x, 200, 0, w, h);
               const p2 = project3D(x, 200, 1000, w, h);
               ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();
          }
          for(let z=0; z<1000; z+=100) {
              const curZ = z - speed;
              if (curZ < 0) continue;
              const p1 = project3D(-1000, 200, curZ, w, h);
              const p2 = project3D(1000, 200, curZ, w, h);
              ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();
          }
      }
      else if (layer.mode === 'confetti') {
          const particles = particlesRef.current.get(layer.id) || [];
          particles.forEach(p => {
             p.y += 2 + (bass/50); 
             p.rotation += 2;
             if(p.y > h/2 + 500) p.y = -h/2 - 500; 
             
             if(bass > 200) p.y -= 10;

             const proj = project3D(p.x, p.y, p.z, w, h);
             ctx.save();
             ctx.translate(proj.x, proj.y);
             ctx.rotate(p.rotation * Math.PI / 180);
             ctx.fillStyle = layer.color;
             if(Math.random() > 0.5) ctx.fillStyle = layer.gradientTop;
             ctx.fillRect(-5 * proj.scale, -5 * proj.scale, 10 * proj.scale, 10 * proj.scale);
             ctx.restore();
          });
      }
      else if (layer.mode === 'line_bed') {
         const widthPerBar = w / count;
         for(let i=0; i<count; i++) {
            const val = audioData[Math.floor((i/count)*audioData.length)];
            const height = (val/255) * layer.maxHeight * layer.reactivity;
            const x = i * widthPerBar;
            
            ctx.strokeStyle = layer.color;
            ctx.lineWidth = layer.barWidth;
            ctx.beginPath();
            ctx.moveTo(x, h);
            ctx.lineTo(x, h - height);
            ctx.stroke();
            
            ctx.fillStyle = layer.gradientTop;
            ctx.beginPath();
            ctx.arc(x, h - height - 5, layer.barWidth/2, 0, Math.PI*2);
            ctx.fill();
         }
      }
      else {
          const barW = (w / count) * 0.8;
          const spacing = (w / count) * 0.2;
          for (let i = 0; i < count; i++) {
              const val = audioData[Math.floor((i / count) * audioData.length)] || 0;
              const height = (val / 255) * layer.maxHeight * layer.reactivity;
              const grad = ctx.createLinearGradient(0, h/2, 0, h/2 - height);
              grad.addColorStop(0, layer.color);
              grad.addColorStop(1, layer.gradientTop);
              ctx.fillStyle = grad;

              if (layer.mode === 'linear') {
                 ctx.fillRect(i * (barW + spacing), h - height, barW, height);
              } else {
                 const angle = (i / count) * Math.PI * 2;
                 const radius = 200;
                 const x = w/2 + Math.cos(angle) * radius;
                 const y = h/2 + Math.sin(angle) * radius;
                 const endX = w/2 + Math.cos(angle) * (radius + height);
                 const endY = h/2 + Math.sin(angle) * (radius + height);
                 ctx.lineWidth = layer.barWidth;
                 ctx.strokeStyle = grad;
                 ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(endX, endY); ctx.stroke();
              }
          }
      }
  };
  
  const drawLyrics = (ctx: CanvasRenderingContext2D, layer: LyricsLayer, w: number, h: number, bass: number) => {
      ctx.font = `bold ${layer.fontSize}px "${layer.fontFamily}"`;
      ctx.fillStyle = layer.color;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.globalAlpha = layer.opacity;
      
      const lines = layer.textLines.length > 0 ? layer.textLines : ["( No Lyrics )"];
      const speed = layer.mode === 'beat_switch' ? 2000 : 5000; 
      const index = Math.floor(Date.now() / speed) % lines.length;
      const text = lines[index];
      
      const scale = 1 + (bass/255) * 0.1 * layer.reactivity;
      ctx.save();
      ctx.translate(w/2, (layer.y/100) * h);
      ctx.scale(scale, scale);
      
      const drawFn = () => ctx.fillText(text, 0, 0);
      
      applyDropShadow(ctx, layer.shadow);
      drawFn();
      drawInnerShadow(ctx, layer.shadow, drawFn);
      
      ctx.restore();
  };
  
  const drawNoise = (ctx: CanvasRenderingContext2D, layer: NoiseLayer, w: number, h: number) => {
      // NO SHADOW for noise
      for(let i=0; i<100; i++) {
          const x = Math.random() * w;
          const y = Math.random() * h;
          ctx.fillStyle = layer.color;
          ctx.globalAlpha = Math.random() * 0.5 * layer.intensity;
          ctx.fillRect(x, y, 2, 2);
      }
      ctx.globalAlpha = 1; 
  };

  const animate = (timestamp: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        if(lastFrameRef.current) {
            lastFrameRef.current.width = width;
            lastFrameRef.current.height = height;
        }
    }

    if (isPlaying && audioRef.current) audioController.resume();
    const audioData = audioController.getFrequencyData();
    const bass = audioController.getBassEnergy();

    // --- Butterchurn / Trails Logic ---
    const butterchurnLayer = layers.find(l => l.type === LayerType.BUTTERCHURN && l.visible) as ButterchurnLayer | undefined;
    
    if (butterchurnLayer && lastFrameRef.current) {
        const lfCtx = lastFrameRef.current.getContext('2d');
        if (lfCtx) {
            lfCtx.globalCompositeOperation = 'copy';
            lfCtx.drawImage(canvas, 0, 0);
            
            ctx.globalCompositeOperation = 'source-over';
            ctx.clearRect(0, 0, width, height);
            
            ctx.save();
            ctx.globalCompositeOperation = butterchurnLayer.blendMode || 'source-over';
            ctx.translate(width/2, height/2);
            ctx.scale(butterchurnLayer.zoom, butterchurnLayer.zoom);
            ctx.rotate(butterchurnLayer.rotate);
            ctx.translate(-width/2, -height/2);
            ctx.globalAlpha = butterchurnLayer.decay;
            ctx.drawImage(lastFrameRef.current, 0, 0);
            ctx.restore();
        }
    } else {
        ctx.globalCompositeOperation = 'source-over';
        ctx.clearRect(0, 0, width, height);
    }
    
    ctx.globalAlpha = 1;

    // --- Render Layers ---
    layers.forEach(layer => {
        if (!layer.visible) return;
        
        ctx.globalCompositeOperation = layer.blendMode || 'source-over';
        ctx.shadowColor = 'transparent'; 
        ctx.shadowBlur = 0;

        try {
            if (layer.type === LayerType.BACKGROUND) drawBackground(ctx, layer as BackgroundLayer, width, height, bass, timestamp);
            else if (layer.type === LayerType.PARTICLES) {
                 const l = layer as ParticleSystemLayer;
                 // NO SHADOW for particles
                 const parts = particlesRef.current.get(l.id) || [];
                 ctx.fillStyle = l.color;
                 ctx.globalAlpha = l.opacity;
                 
                 parts.forEach(p => {
                     if(l.depth3D) { p.z -= l.speed * 2; if(p.z < 1) p.z = 800; }
                     else { p.y += l.direction==='up'?-l.speed:l.speed; if(p.y>height)p.y=0; if(p.y<0)p.y=height; }
                     
                     const proj = l.depth3D ? project3D(p.x, p.y, p.z, width, height) : {x: p.x, y: p.y, scale: 1};
                     
                     ctx.beginPath();
                     if (l.shape === 'square') {
                         ctx.fillRect(proj.x, proj.y, p.size * proj.scale, p.size * proj.scale);
                     } else if (l.shape === 'line') {
                         ctx.fillRect(proj.x, proj.y, 2, p.size * proj.scale * 5);
                     } else {
                         ctx.arc(proj.x, proj.y, p.size * proj.scale * (1 + bass/255), 0, Math.PI*2);
                         ctx.fill();
                     }
                 });
            }
            else if (layer.type === LayerType.BARS_3D) drawSpectrum3D(ctx, layer as Bars3DLayer, width, height, audioData, bass);
            else if (layer.type === LayerType.LYRICS) drawLyrics(ctx, layer as LyricsLayer, width, height, bass);
            else if (layer.type === LayerType.NOISE) drawNoise(ctx, layer as NoiseLayer, width, height);
            else if (layer.type === LayerType.TEXT) {
                const tl = layer as TextLayer;
                
                if (tl.animation === 'flicker') {
                    if (Math.random() > 0.5) return;
                }
                if (tl.animation === 'cut') {
                    if (Math.floor(timestamp / 200) % 2 === 0) return;
                }
                
                let alpha = tl.opacity;
                if (tl.animation === 'fade') {
                    alpha = tl.opacity * ((Math.sin(timestamp * 0.005) + 1) / 2);
                }
                
                ctx.globalAlpha = alpha;
                
                const scale = 1 + (bass/255) * 0.1 * tl.reactivity;
                ctx.save();
                // Move to position
                ctx.translate((tl.x/100)*width, (tl.y/100)*height);
                ctx.scale(scale, scale);
                
                if (tl.animation === 'spin_3d') {
                    ctx.rotate(timestamp * 0.001);
                }
                
                ctx.font = `bold ${tl.fontSize}px "${tl.fontFamily}"`;
                // Center text alignment logic so 50% is true middle
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                
                // Prepare Fill style
                if (tl.fillType === 'gradient') {
                    const grad = ctx.createLinearGradient(0, -tl.fontSize/2, 0, tl.fontSize/2);
                    grad.addColorStop(0, tl.gradientColors[0]);
                    grad.addColorStop(1, tl.gradientColors[1]);
                    ctx.fillStyle = grad;
                } else {
                    ctx.fillStyle = tl.color;
                }
                
                let offsetX = 0; let offsetY = 0;
                if (tl.animation === 'shake') { offsetX = (Math.random()-0.5)*10; offsetY = (Math.random()-0.5)*10; }
                
                const drawText = () => {
                     if (tl.isOutline) {
                         ctx.strokeStyle = tl.fillType === 'gradient' ? ctx.fillStyle : tl.color;
                         ctx.lineWidth = 2;
                         ctx.strokeText(tl.content, offsetX, offsetY);
                     } else {
                         ctx.fillText(tl.content, offsetX, offsetY);
                     }
                };

                // Drop Shadow (Native)
                applyDropShadow(ctx, tl.shadow);
                drawText();
                
                // Inner Shadow (Simulation)
                drawInnerShadow(ctx, tl.shadow, drawText);

                ctx.restore();
            }
            else if (layer.type === LayerType.IMAGE_LOGO) {
                const il = layer as ImageLayer;
                if(il.image) {
                    const img = getCachedImage(il.image);
                    if(img && img.complete) {
                        ctx.globalAlpha = il.opacity;
                        const scale = 1 + (bass/255)*il.beatScale;
                        ctx.save(); 
                        ctx.translate((il.x/100)*width, (il.y/100)*height); 
                        ctx.rotate(il.rotation * Math.PI/180);
                        
                        const dw = il.width * scale;
                        const dh = il.width * scale * (img.height/img.width);
                        
                        const filters: string[] = [];
                        if (il.blurAmount > 0) filters.push(`blur(${il.blurAmount}px)`);
                        if (il.blurBrightness !== 1) filters.push(`brightness(${il.blurBrightness})`);
                        if (il.blurOpacity !== 1) filters.push(`opacity(${il.blurOpacity})`);
                        
                        if (filters.length > 0) ctx.filter = filters.join(' ');
                        
                        const drawImg = () => ctx.drawImage(img, -dw/2, -dh/2, dw, dh);
                        
                        applyDropShadow(ctx, il.shadow);
                        drawImg();
                        drawInnerShadow(ctx, il.shadow, drawImg);

                        ctx.restore();
                    }
                }
            }
        } catch (err) {
            // Suppress render errors
        }
    });

    requestRef.current = requestAnimationFrame(animate);
  };

  useEffect(() => {
    requestRef.current = requestAnimationFrame(animate);
    return () => { if (requestRef.current) cancelAnimationFrame(requestRef.current); };
  });

  return <canvas ref={canvasRef} className="w-full h-full block object-contain bg-black" />;
};

export default VisualizerCanvas;
