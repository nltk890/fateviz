
import React, { useState } from 'react';
import { Layer, LayerType } from '../types';
import { PRESET_THEMES } from '../constants';
import { Plus, Trash2, Layers, Type, Image as ImageIcon, BarChart2, Activity, ArrowUp, ArrowDown, Mic, Zap, Eye, Sparkles, Grid } from 'lucide-react';

interface Props {
  layers: Layer[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onAdd: (type: LayerType) => void;
  onRemove: (id: string) => void;
  onToggleVisibility: (id: string) => void;
  onMove: (id: string, direction: 'up' | 'down') => void;
  onSetLayers: (layers: Layer[]) => void;
}

const Sidebar: React.FC<Props> = ({ layers, selectedId, onSelect, onAdd, onRemove, onToggleVisibility, onMove, onSetLayers }) => {
  const [showThemes, setShowThemes] = useState(false);

  const getIcon = (type: LayerType) => {
      switch (type) {
          case LayerType.BACKGROUND: return <ImageIcon size={14} />;
          case LayerType.PARTICLES: return <Activity size={14} />;
          case LayerType.TEXT: return <Type size={14} />;
          case LayerType.BARS_3D: return <BarChart2 size={14} />;
          case LayerType.LYRICS: return <Mic size={14} />;
          case LayerType.BUTTERCHURN: return <Eye size={14} />;
          case LayerType.NOISE: return <Zap size={14} />;
          default: return <Layers size={14} />;
      }
  };

  const displayLayers = [...layers].reverse();

  return (
    <div className="w-72 shrink-0 bg-black/40 backdrop-blur-xl border-r border-white/5 flex flex-col h-full relative z-20">
      {/* Header */}
      <div className="p-6 border-b border-white/5 flex justify-between items-center shrink-0">
        <h2 className="text-lg font-bold text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-400 tracking-tight font-orbitron">
          LAYERS
        </h2>
        <button 
            onClick={() => setShowThemes(!showThemes)}
            className="text-[10px] px-2.5 py-1.5 bg-purple-500/10 text-purple-300 rounded-full border border-purple-500/20 hover:bg-purple-500/20 hover:border-purple-500/40 transition-all flex items-center gap-1.5 font-medium"
        >
            <Sparkles size={10}/> Themes
        </button>
      </div>

      {/* Theme Popup */}
      {showThemes && (
          <div className="absolute top-[70px] left-2 right-2 bg-gray-900/90 backdrop-blur-xl border border-white/10 z-30 p-3 rounded-xl shadow-2xl grid grid-cols-1 gap-1 animate-in fade-in zoom-in-95 duration-200">
              {PRESET_THEMES.map(theme => (
                  <button 
                    key={theme.name}
                    onClick={() => { onSetLayers(JSON.parse(JSON.stringify(theme.layers))); setShowThemes(false); }}
                    className="p-3 text-xs text-left rounded-lg bg-white/5 hover:bg-purple-600 hover:text-white transition-all border border-transparent hover:border-purple-400 flex items-center gap-2 group"
                  >
                      <div className="w-2 h-2 rounded-full bg-purple-500 group-hover:bg-white"></div>
                      {theme.name}
                  </button>
              ))}
          </div>
      )}

      {/* Layer List */}
      <div className="flex-1 overflow-y-auto p-3 space-y-1.5 custom-scrollbar">
        {displayLayers.map((layer) => (
          <div 
            key={layer.id}
            onClick={() => onSelect(layer.id)}
            className={`
              group flex items-center justify-between p-3.5 rounded-xl cursor-pointer transition-all border
              ${selectedId === layer.id 
                ? 'bg-purple-600/20 border-purple-500/50 shadow-[0_0_15px_rgba(147,51,234,0.1)]' 
                : 'bg-white/5 border-white/5 hover:bg-white/10 hover:border-white/10'}
            `}
          >
            <div className="flex items-center gap-3.5 text-sm min-w-0">
              <span className={`p-1.5 rounded-md ${selectedId === layer.id ? 'bg-purple-500 text-white' : 'bg-white/5 text-gray-400'}`}>{getIcon(layer.type)}</span>
              <span className={`truncate font-medium text-xs ${selectedId === layer.id ? 'text-white' : 'text-gray-400 group-hover:text-gray-200'}`}>
                {layer.name}
              </span>
            </div>
            
            {/* Hover Actions */}
            <div className={`flex items-center gap-1 transition-opacity ${selectedId === layer.id ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
               <button onClick={(e) => {e.stopPropagation(); onMove(layer.id, 'up')}} className="p-1 text-gray-500 hover:text-white hover:bg-white/10 rounded"><ArrowUp size={10}/></button>
               <button onClick={(e) => {e.stopPropagation(); onMove(layer.id, 'down')}} className="p-1 text-gray-500 hover:text-white hover:bg-white/10 rounded"><ArrowDown size={10}/></button>
               <input 
                 type="checkbox" 
                 checked={layer.visible}
                 onClick={(e) => e.stopPropagation()}
                 onChange={(e) => { onToggleVisibility(layer.id); }}
                 className="accent-purple-500 h-3 w-3 ml-1 cursor-pointer rounded-sm"
               />
               {layer.type !== LayerType.BACKGROUND && (
                   <button 
                    onClick={(e) => { e.stopPropagation(); onRemove(layer.id); }}
                    className="text-gray-500 hover:text-red-400 hover:bg-red-900/20 p-1 rounded ml-1 transition-colors"
                   >
                     <Trash2 size={10} />
                   </button>
               )}
            </div>
          </div>
        ))}
      </div>

      {/* Footer / Add Layer */}
      <div className="p-4 border-t border-white/5 bg-black/20 backdrop-blur-md">
        <div className="grid grid-cols-4 gap-2">
            {[
                {t: LayerType.PARTICLES, l: 'Partcl', i: <Activity size={14}/>},
                {t: LayerType.BARS_3D, l: '3D FX', i: <BarChart2 size={14}/>},
                {t: LayerType.TEXT, l: 'Text', i: <Type size={14}/>},
                {t: LayerType.LYRICS, l: 'Lyrics', i: <Mic size={14}/>},
                {t: LayerType.BUTTERCHURN, l: 'Trip', i: <Eye size={14}/>},
                {t: LayerType.NOISE, l: 'Noise', i: <Zap size={14}/>},
                {t: LayerType.IMAGE_LOGO, l: 'Logo', i: <ImageIcon size={14}/>},
            ].map(btn => (
                <button 
                  key={btn.l}
                  onClick={() => onAdd(btn.t)}
                  className="flex flex-col items-center justify-center p-2.5 bg-white/5 rounded-lg hover:bg-white/10 hover:scale-105 active:scale-95 border border-white/5 hover:border-purple-500/30 text-[9px] text-gray-400 gap-1.5 transition-all hover:text-white group"
                >
                  <div className="text-purple-400 group-hover:text-purple-300">{btn.i}</div> 
                  <span className="font-medium">{btn.l}</span>
                </button>
            ))}
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
