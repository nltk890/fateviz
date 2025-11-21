
import React, { useContext } from 'react';
import { Layer, LayerType, ParticleSystemLayer, TextLayer, BackgroundLayer, Bars3DLayer, ImageLayer, LyricsLayer, ButterchurnLayer, NoiseLayer, DEFAULT_FONTS, BLEND_MODES, ShadowSettings } from '../types';
import { COLOR_PALETTES, DEFAULT_LAYER_SHADOWS } from '../constants';
import { Sliders, Sparkles, AlignLeft, Image as ImageIcon, Type, Mic, Settings2 } from 'lucide-react';
import ColorPicker from './ColorPicker';

interface Props {
  layer: Layer | null;
  onUpdate: (updatedLayer: Layer) => void;
  savedColors: string[];
  onSaveColor: (c: string) => void;
  onDeleteColor: (c: string) => void;
}

const ControlPanel: React.FC<Props> = ({ layer, onUpdate, savedColors, onSaveColor, onDeleteColor }) => {
  
  const handleChange = (field: string, value: any) => {
    if(layer) onUpdate({ ...layer, [field]: value });
  };

  const handleShadowChange = (type: 'drop' | 'inner', field: keyof ShadowSettings, value: any) => {
      if(layer) {
          const currentShadows = layer.shadow || JSON.parse(JSON.stringify(DEFAULT_LAYER_SHADOWS));
          const updatedShadows = {
              ...currentShadows,
              [type]: {
                  ...currentShadows[type],
                  [field]: value
              }
          };
          onUpdate({ ...layer, shadow: updatedShadows });
      }
  };

  if (!layer) return <div className="w-80 shrink-0 bg-black/40 backdrop-blur-xl border-l border-white/5 p-6 text-gray-500 text-sm flex flex-col items-center justify-center h-full"><Settings2 className="mb-4 opacity-20" size={48}/><span>Select a layer to edit</span></div>;

  // --- Helper Renderers ---

  const renderSlider = (label: string, field: string, min: number, max: number, step = 1) => (
    <div className="mb-5">
      <div className="flex justify-between mb-2">
        <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">{label}</label>
        <span className="text-[10px] text-purple-300 font-mono bg-purple-900/30 px-1.5 py-0.5 rounded border border-purple-500/20">{(layer as any)[field]}</span>
      </div>
      <input
        type="range" min={min} max={max} step={step}
        value={(layer as any)[field]}
        onChange={(e) => handleChange(field, parseFloat(e.target.value))}
        className="w-full"
      />
    </div>
  );

  const renderColor = (label: string, field: string) => (
     <div className="mb-5">
        <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block mb-2">{label}</label>
        <div className="p-1 bg-white/5 rounded-lg border border-white/5">
            <ColorPicker 
                color={(layer as any)[field]} 
                onChange={(c) => handleChange(field, c)}
                savedColors={savedColors}
                onSaveColor={onSaveColor}
                onDeleteColor={onDeleteColor}
            />
        </div>
     </div>
  );

  const renderSelect = (label: string, field: string, options: string[]) => (
      <div className="mb-5">
          <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block mb-2">{label}</label>
          <div className="relative">
            <select 
                value={(layer as any)[field]} 
                onChange={(e) => handleChange(field, e.target.value)} 
                className="w-full bg-white/5 border border-white/10 text-xs p-3 rounded-lg text-white uppercase focus:border-purple-500 focus:bg-black focus:outline-none appearance-none transition-colors"
            >
                {options.map(o => <option key={o} value={o} className="bg-gray-900">{o.replace(/_/g, ' ')}</option>)}
            </select>
            <div className="absolute right-3 top-3.5 pointer-events-none">
                <svg className="w-3 h-3 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
            </div>
          </div>
      </div>
  );
  
  const renderGradientPicker = (label: string, field: string) => {
      const colors = (layer as any)[field] as [string, string];
      return (
        <div className="mb-5">
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block mb-2">{label}</label>
            <div className="flex flex-col gap-2 p-2.5 bg-white/5 rounded-xl border border-white/10">
                <div className="flex items-center gap-2">
                    <span className="text-[10px] text-gray-500 w-8 font-medium">START</span>
                    <div className="flex-1">
                        <ColorPicker color={colors[0]} onChange={c => {const n=[...colors]; n[0]=c; handleChange(field, n)}} savedColors={savedColors} onSaveColor={onSaveColor} onDeleteColor={onDeleteColor}/>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                     <span className="text-[10px] text-gray-500 w-8 font-medium">END</span>
                     <div className="flex-1">
                        <ColorPicker color={colors[1]} onChange={c => {const n=[...colors]; n[1]=c; handleChange(field, n)}} savedColors={savedColors} onSaveColor={onSaveColor} onDeleteColor={onDeleteColor}/>
                     </div>
                </div>
            </div>
        </div>
      );
  };

  const renderSingleShadowType = (type: 'drop' | 'inner', label: string) => {
      const shadowConfig = layer.shadow ? layer.shadow[type] : DEFAULT_LAYER_SHADOWS[type];
      
      return (
          <div className="mb-4 last:mb-0">
              <div className="flex items-center justify-between mb-2">
                 <label className="text-xs text-gray-300 font-medium flex items-center gap-2 cursor-pointer hover:text-white transition select-none">
                    <input 
                        type="checkbox" 
                        checked={shadowConfig.enabled} 
                        onChange={e => handleShadowChange(type, 'enabled', e.target.checked)} 
                        className="accent-purple-500 w-3.5 h-3.5 rounded bg-white/10 border-white/20"
                    />
                    {label}
                 </label>
              </div>
              
              {shadowConfig.enabled && (
                  <div className="pl-4 border-l border-white/10 ml-1.5 pt-2 space-y-3">
                      <div className="w-full bg-white/5 p-1.5 rounded-lg border border-white/5">
                        <ColorPicker 
                            color={shadowConfig.color} 
                            onChange={c => handleShadowChange(type, 'color', c)} 
                            savedColors={savedColors} 
                            onSaveColor={onSaveColor} 
                            onDeleteColor={onDeleteColor}
                        />
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                           <div>
                               <label className="text-[9px] text-gray-500 block text-center mb-1">X</label>
                               <input type="number" value={shadowConfig.x} onChange={e => handleShadowChange(type, 'x', parseFloat(e.target.value))} className="w-full bg-black/30 border border-white/10 text-xs p-1.5 rounded text-center focus:border-purple-500 focus:outline-none text-white"/>
                           </div>
                           <div>
                               <label className="text-[9px] text-gray-500 block text-center mb-1">Y</label>
                               <input type="number" value={shadowConfig.y} onChange={e => handleShadowChange(type, 'y', parseFloat(e.target.value))} className="w-full bg-black/30 border border-white/10 text-xs p-1.5 rounded text-center focus:border-purple-500 focus:outline-none text-white"/>
                           </div>
                           <div>
                               <label className="text-[9px] text-gray-500 block text-center mb-1">Blur</label>
                               <input type="number" value={shadowConfig.blur} onChange={e => handleShadowChange(type, 'blur', parseFloat(e.target.value))} className="w-full bg-black/30 border border-white/10 text-xs p-1.5 rounded text-center focus:border-purple-500 focus:outline-none text-white"/>
                           </div>
                      </div>
                  </div>
              )}
          </div>
      );
  };

  // --- Primary Content Rendering ---
  const renderPrimaryContent = () => {
      if (layer.type === LayerType.TEXT) {
          return (
             <div className="mb-8 group">
                <label className="flex items-center gap-2 text-xs font-bold text-purple-300 mb-3 uppercase tracking-wider">
                    <Type size={14} /> Text Content
                </label>
                <textarea 
                    value={(layer as TextLayer).content} 
                    onChange={e => handleChange('content', e.target.value)} 
                    className="w-full bg-black/20 text-white text-sm p-4 rounded-xl border border-white/10 focus:border-purple-500/50 focus:ring-2 focus:ring-purple-500/20 focus:outline-none transition-all resize-y min-h-[100px]" 
                    rows={2}
                    placeholder="Enter display text..."
                />
             </div>
          );
      }
      if (layer.type === LayerType.LYRICS) {
           return (
               <div className="mb-8">
                   <label className="flex items-center gap-2 text-xs font-bold text-purple-300 mb-3 uppercase tracking-wider">
                       <Mic size={14}/> Lyrics
                   </label>
                   <textarea 
                      value={(layer as LyricsLayer).textLines.join('\n')} 
                      onChange={e => handleChange('textLines', e.target.value.split('\n'))}
                      className="w-full h-48 bg-black/20 text-xs p-4 text-white rounded-xl border border-white/10 focus:border-purple-500/50 focus:ring-2 focus:ring-purple-500/20 focus:outline-none font-mono leading-relaxed"
                      placeholder="Line 1&#10;Line 2&#10;Line 3..."
                   />
                   <p className="text-[10px] text-gray-500 mt-2 italic px-1">Each line synchronizes with beat detection pulses.</p>
               </div>
           );
      }
      if (layer.type === LayerType.IMAGE_LOGO) {
          return (
              <div className="mb-8">
                  <label className="flex items-center gap-2 text-xs font-bold text-purple-300 mb-3 uppercase tracking-wider">
                      <ImageIcon size={14}/> Image Source
                  </label>
                  <label className="block w-full bg-black/20 hover:bg-white/5 p-6 text-center cursor-pointer border border-dashed border-white/10 hover:border-purple-500/50 rounded-xl transition-all group relative overflow-hidden">
                      {(layer as ImageLayer).image ? (
                          <div className="relative z-10">
                              <img src={(layer as ImageLayer).image!} className="h-32 mx-auto object-contain mb-3 rounded-lg shadow-lg" />
                              <div className="text-[10px] text-purple-200 font-bold bg-purple-900/80 px-3 py-1 rounded-full inline-block border border-purple-500/30">Replace Image</div>
                          </div>
                      ) : (
                          <div className="py-8">
                               <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-3 text-gray-500 group-hover:text-purple-400 transition-colors"><ImageIcon size={24}/></div>
                               <span className="text-xs text-gray-400 font-medium">Click to Upload</span>
                          </div>
                      )}
                      <input type="file" className="hidden" accept="image/*" onChange={(e) => {
                               const file = e.target.files?.[0];
                               if(file) { const r = new FileReader(); r.onload=ev=>handleChange('image', ev.target?.result); r.readAsDataURL(file); }
                      }}/>
                  </label>
              </div>
          );
      }
      return null;
  };

  return (
    <div className="w-80 shrink-0 bg-black/40 backdrop-blur-xl border-l border-white/5 flex flex-col h-full relative z-20">
      <div className="p-6 border-b border-white/5 shrink-0 flex items-center gap-2">
         <Settings2 size={16} className="text-purple-400"/>
         <span className="font-orbitron font-bold text-white tracking-wide">SETTINGS</span>
      </div>

      <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
         {/* 1. Layer Name */}
         <div className="mb-8">
            <label className="text-[10px] font-bold text-gray-400 block mb-2 uppercase tracking-wider">Layer Name</label>
            <input 
                type="text" 
                value={layer.name} 
                onChange={(e) => handleChange('name', e.target.value)} 
                className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-sm text-white focus:border-purple-500/50 focus:bg-black focus:outline-none transition-colors"
            />
         </div>

         {/* 2. Primary Content */}
         {renderPrimaryContent()}

         <div className="h-px bg-white/5 my-6 w-full"></div>

         {/* 3. Composition Controls */}
         <div className="mb-6">
             <h3 className="text-[10px] text-gray-500 uppercase font-bold tracking-wider mb-4 flex items-center gap-2"><Sliders size={10}/> Composition</h3>
             
             {renderSelect("Blend Mode", "blendMode", BLEND_MODES)}
             
             <div className="bg-white/5 p-4 rounded-xl border border-white/5 space-y-1">
                {renderSlider("Opacity", "opacity", 0, 1, 0.01)}
                {renderSlider("Audio Reactivity", "reactivity", 0, 2, 0.1)}
             </div>
         </div>

         <div className="h-px bg-white/5 my-6 w-full"></div>

         {/* 4. Specific Layer Controls */}
         <div className="mb-6">
             <h3 className="text-[10px] text-gray-500 uppercase font-bold tracking-wider mb-4 flex items-center gap-2"><Sparkles size={10}/> Style</h3>
             
             {/* BACKGROUND */}
             {layer.type === LayerType.BACKGROUND && (
                 <>
                    <div className="flex gap-1 mb-6 bg-black/20 p-1 rounded-lg border border-white/5">
                        {['solid','gradient','mesh','image'].map(t => (
                            <button 
                                key={t} 
                                onClick={()=>handleChange('bgType', t)} 
                                className={`text-[9px] flex-1 py-2 rounded-md uppercase font-bold transition-all ${ (layer as BackgroundLayer).bgType === t ? 'bg-white/10 text-white shadow-sm border border-white/10' : 'text-gray-500 hover:text-gray-300 hover:bg-white/5'}`}
                            >
                                {t}
                            </button>
                        ))}
                    </div>
                    
                    {(layer as BackgroundLayer).bgType === 'solid' && renderColor("Fill Color", "color")}
                    
                    {(layer as BackgroundLayer).bgType === 'gradient' && (
                        <>
                            {renderGradientPicker("Gradient", "gradientColors")} 
                            {renderSlider("Angle", "gradientDirection", 0, 360)}
                        </>
                    )}
                    
                    {(layer as BackgroundLayer).bgType === 'mesh' && (
                        <div className="mb-6">
                            <label className="text-[10px] font-bold text-gray-400 block mb-3 uppercase tracking-wider">Palette Preset</label>
                            <div className="flex gap-2 flex-wrap p-3 bg-white/5 rounded-xl border border-white/5">
                                {Object.entries(COLOR_PALETTES).map(([name, colors]) => (
                                    <button 
                                        key={name} 
                                        onClick={() => handleChange('meshColors', colors)} 
                                        className="w-8 h-8 rounded-full border border-white/10 hover:border-white hover:scale-110 transition-all shadow-lg" 
                                        style={{background: `linear-gradient(135deg, ${colors[0]}, ${colors[3]})`}} 
                                        title={name}
                                    />
                                ))}
                            </div>
                            <div className="mt-5">
                                {renderSlider("Flow Speed", "meshSpeed", 0, 5, 0.1)}
                            </div>
                        </div>
                    )}
                    
                    {(layer as BackgroundLayer).bgType === 'image' && (
                        <>
                        <label className="block w-full bg-black/20 p-4 text-center cursor-pointer border border-dashed border-white/10 rounded-xl mb-5 hover:bg-white/5 hover:border-white/20 transition">
                            <span className="text-xs text-gray-400 flex flex-col items-center gap-1">
                                <ImageIcon size={16}/>
                                {(layer as BackgroundLayer).image ? 'Change Image' : 'Select Image'}
                            </span>
                            <input type="file" className="hidden" onChange={(e) => {
                                 const file = e.target.files?.[0];
                                 if(file) { const r = new FileReader(); r.onload=ev=>handleChange('image', ev.target?.result); r.readAsDataURL(file); }
                            }}/>
                        </label>
                        {renderSelect("Fit Mode", "imageFit", ['cover', 'contain', 'stretch'])}
                        </>
                    )}
                    
                    <div className="bg-purple-900/10 p-4 rounded-xl border border-purple-500/10 mt-6">
                        <label className="text-[10px] font-bold text-purple-300 block mb-4 uppercase tracking-wider">Filters</label>
                        {renderSlider("Blur", "blurAmount", 0, 50)}
                        {renderSlider("Brightness", "blurBrightness", 0, 2, 0.1)}
                        {renderSlider("Opacity", "blurOpacity", 0, 1, 0.05)}
                    </div>
                 </>
             )}

             {/* PARTICLES */}
             {layer.type === LayerType.PARTICLES && (
                 <>
                     {renderSlider("Count", "count", 10, 500)}
                     {renderSlider("Speed", "speed", 0, 10, 0.1)}
                     {renderSelect("Shape", "shape", ['circle', 'square', 'line', 'star'])}
                     {renderSelect("Direction", "direction", ['down', 'up', 'spread', 'spiral', 'random'])}
                     <div className="flex items-center gap-2 mb-5 p-3 bg-white/5 rounded-lg border border-white/5">
                        <input 
                            type="checkbox" 
                            checked={(layer as ParticleSystemLayer).depth3D} 
                            onChange={e => handleChange('depth3D', e.target.checked)} 
                            className="accent-purple-500 w-4 h-4 rounded bg-black"
                        />
                        <span className="text-xs text-gray-300 font-medium">3D Depth Field</span>
                     </div>
                     {renderColor("Color", "color")}
                 </>
             )}

             {/* 3D BARS */}
             {layer.type === LayerType.BARS_3D && (
                 <>
                     {renderSelect("Style", "mode", ['linear', 'circular', 'ground', 'wave', 'confetti', 'line_bed'])}
                     {renderColor("Base Color", "color")}
                     {renderColor("Top Gradient", "gradientTop")}
                     {renderSlider("Bars", "count", 4, 256)}
                     {renderSlider("Height", "maxHeight", 100, 1000)}
                     {renderSlider("Thickness", "barWidth", 1, 50)}
                 </>
             )}
             
             {/* LYRICS SPECIFIC */}
             {layer.type === LayerType.LYRICS && (
                 <>
                     <div className="mb-5">
                        <label className="text-[10px] font-bold text-gray-400 block mb-2 uppercase tracking-wider">Font</label>
                        <input type="text" value={(layer as LyricsLayer).fontFamily} onChange={e => handleChange('fontFamily', e.target.value)} className="w-full bg-white/5 border border-white/10 text-xs p-3 rounded-lg text-white focus:border-purple-500/50 focus:outline-none"/>
                     </div>
                     {renderSlider("Size", "fontSize", 20, 200)}
                     {renderColor("Color", "color")}
                     {renderSlider("Y Position", "y", 0, 100)}
                 </>
             )}
             
             {/* BUTTERCHURN */}
             {layer.type === LayerType.BUTTERCHURN && (
                 <>
                     {renderSlider("Zoom", "zoom", 0.9, 1.2, 0.001)}
                     {renderSlider("Rotate", "rotate", -0.1, 0.1, 0.001)}
                     {renderSlider("Decay", "decay", 0.5, 0.99, 0.01)}
                 </>
             )}
             
             {/* NOISE */}
             {layer.type === LayerType.NOISE && (
                 <>
                    {renderSlider("Intensity", "intensity", 0, 1, 0.01)}
                    {renderColor("Color", "color")}
                 </>
             )}
             
             {/* TEXT SPECIFIC */}
             {layer.type === LayerType.TEXT && (
                 <>
                    <label className="text-[10px] font-bold text-gray-400 block mb-2 uppercase tracking-wider">Position</label>
                    <div className="grid grid-cols-2 gap-4 mb-4 bg-white/5 p-3 rounded-xl border border-white/5">
                       <div className="flex flex-col">{renderSlider("X", "x", 0, 100)}</div>
                       <div className="flex flex-col">{renderSlider("Y", "y", 0, 100)}</div>
                    </div>

                    {renderSlider("Size", "fontSize", 20, 400)}
                    
                    <div className="mb-5">
                        <label className="text-[10px] font-bold text-gray-400 block mb-2 uppercase tracking-wider">Font Family</label>
                        <input 
                            type="text" 
                            value={(layer as TextLayer).fontFamily} 
                            onChange={e => handleChange('fontFamily', e.target.value)}
                            className="w-full bg-white/5 border border-white/10 text-xs p-3 rounded-lg text-white focus:border-purple-500/50 focus:outline-none"
                        />
                    </div>
                    
                    <div className="mb-5">
                        <label className="text-[10px] font-bold text-gray-400 block mb-2 uppercase tracking-wider">Fill Mode</label>
                        <div className="flex gap-2 bg-black/20 p-1 rounded-lg border border-white/5">
                            <button onClick={() => handleChange('fillType', 'solid')} className={`flex-1 py-2 text-[9px] rounded-md uppercase font-bold transition-all ${ (layer as TextLayer).fillType === 'solid' ? 'bg-white/10 text-white border border-white/10' : 'text-gray-500 hover:text-gray-300' }`}>Solid</button>
                            <button onClick={() => handleChange('fillType', 'gradient')} className={`flex-1 py-2 text-[9px] rounded-md uppercase font-bold transition-all ${ (layer as TextLayer).fillType === 'gradient' ? 'bg-white/10 text-white border border-white/10' : 'text-gray-500 hover:text-gray-300' }`}>Gradient</button>
                        </div>
                    </div>

                    {(layer as TextLayer).fillType === 'solid' && renderColor("Color", "color")}
                    {(layer as TextLayer).fillType === 'gradient' && renderGradientPicker("Gradient", "gradientColors")}

                    {renderSelect("Animation", "animation", ['none', 'pulse', 'shake', 'wave', 'fade', 'flicker', 'cut', 'spin_3d'])}
                    
                    <div className="flex items-center gap-2 mb-5 p-3 bg-white/5 rounded-lg border border-white/5">
                       <input type="checkbox" checked={(layer as TextLayer).isOutline} onChange={e => handleChange('isOutline', e.target.checked)} className="accent-purple-500 w-4 h-4 rounded bg-black"/>
                       <span className="text-xs text-gray-300 font-medium">Outline (Stroke) Only</span>
                    </div>
                 </>
             )}

             {/* IMAGE / LOGO SPECIFIC */}
             {layer.type === LayerType.IMAGE_LOGO && (
                 <>
                    <label className="text-[10px] font-bold text-gray-400 block mb-2 uppercase tracking-wider">Position</label>
                    <div className="grid grid-cols-2 gap-4 mb-4 bg-white/5 p-3 rounded-xl border border-white/5">
                        <div className="flex flex-col">{renderSlider("X", "x", 0, 100)}</div>
                        <div className="flex flex-col">{renderSlider("Y", "y", 0, 100)}</div>
                    </div>
                    {renderSlider("Width", "width", 10, 1000)}
                    {renderSlider("Rotation", "rotation", 0, 360)}
                    {renderSlider("Beat Scale", "beatScale", 0, 2, 0.1)}

                    <div className="bg-purple-900/10 p-4 rounded-xl border border-purple-500/10 mt-6">
                        <label className="text-[10px] font-bold text-purple-300 block mb-4 uppercase tracking-wider">Filters</label>
                        {renderSlider("Blur", "blurAmount", 0, 50)}
                        {renderSlider("Brightness", "blurBrightness", 0, 3, 0.1)}
                        {renderSlider("Opacity", "blurOpacity", 0, 1, 0.05)}
                    </div>
                 </>
             )}
         </div>

         {/* 5. Effects (Shadows) */}
         {(layer.type === LayerType.TEXT || layer.type === LayerType.IMAGE_LOGO || layer.type === LayerType.LYRICS) && (
             <>
                 <div className="h-px bg-white/5 my-6 w-full"></div>
                 <div className="pb-4">
                     <div className="flex items-center gap-2 mb-4">
                         <Sparkles size={12} className="text-purple-400"/>
                         <h3 className="text-[10px] text-gray-500 uppercase font-bold tracking-wider">Shadow FX</h3>
                     </div>
                     <div className="bg-black/20 p-4 rounded-xl border border-white/5 space-y-4">
                         {renderSingleShadowType('inner', 'Inner Shadow / Glow')}
                         <div className="h-px bg-white/5 w-full"></div>
                         {renderSingleShadowType('drop', 'Drop Shadow')}
                     </div>
                 </div>
             </>
         )}
      </div>
    </div>
  );
};

export default ControlPanel;
