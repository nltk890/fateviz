
import React, { useState, useRef, useEffect } from 'react';
import { Plus, Check, Trash2, X } from 'lucide-react';

interface ColorPickerProps {
    color: string;
    onChange: (color: string) => void;
    savedColors: string[];
    onSaveColor: (color: string) => void;
    onDeleteColor: (color: string) => void;
}

// --- Helper Functions for Color Management ---
const hexToRgb = (hex: string) => {
    const shorthandRegex = /^#?([a-f\d])([a-f\d])([a-f\d])$/i;
    hex = hex.replace(shorthandRegex, (m, r, g, b) => r + r + g + g + b + b);
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16)
    } : { r: 0, g: 0, b: 0 };
};

const rgbToHex = (r: number, g: number, b: number) => {
    return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
};

const parseColorStr = (str: string) => {
    // Check if Hex
    if (str.startsWith('#')) {
        const rgb = hexToRgb(str);
        return { ...rgb, a: 1 };
    }
    // Check if RGBA
    if (str.startsWith('rgba')) {
        const match = str.match(/rgba?\((\d+),\s*(\d+),\s*(\d+),?\s*([0-9.]+)?\)/);
        if (match) {
            return {
                r: parseInt(match[1]),
                g: parseInt(match[2]),
                b: parseInt(match[3]),
                a: match[4] !== undefined ? parseFloat(match[4]) : 1
            };
        }
    }
    // Check if RGB
    if (str.startsWith('rgb')) {
         const match = str.match(/rgb?\((\d+),\s*(\d+),\s*(\d+)\)/);
         if (match) {
             return { r: parseInt(match[1]), g: parseInt(match[2]), b: parseInt(match[3]), a: 1 };
         }
    }
    return { r: 0, g: 0, b: 0, a: 1 };
};

const ColorPicker: React.FC<ColorPickerProps> = ({ color, onChange, savedColors, onSaveColor, onDeleteColor }) => {
    const [isOpen, setIsOpen] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);
    
    // Internal state for RGBA
    const [rgba, setRgba] = useState({ r: 255, g: 255, b: 255, a: 1 });

    // Sync internal state when prop changes
    useEffect(() => {
        setRgba(parseColorStr(color));
    }, [color]);

    // Close on click outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleHexChange = (newHex: string) => {
        const rgb = hexToRgb(newHex);
        const newRgba = { ...rgb, a: rgba.a };
        setRgba(newRgba);
        updateParent(newRgba);
    };

    const handleAlphaChange = (newAlpha: number) => {
        const newRgba = { ...rgba, a: newAlpha };
        setRgba(newRgba);
        updateParent(newRgba);
    };

    const updateParent = (val: {r:number, g:number, b:number, a:number}) => {
        if (val.a === 1) {
            onChange(rgbToHex(val.r, val.g, val.b));
        } else {
            onChange(`rgba(${val.r}, ${val.g}, ${val.b}, ${val.a.toFixed(2)})`);
        }
    };

    // Convert current internal RGB to Hex for the native input
    const currentHex = rgbToHex(rgba.r, rgba.g, rgba.b);

    return (
        <div className="relative" ref={containerRef}>
            <div className="flex items-center gap-3">
                <button 
                    onClick={() => setIsOpen(!isOpen)} 
                    className="w-9 h-9 rounded-lg border border-white/20 shadow-lg relative overflow-hidden group transition-transform hover:scale-105"
                >
                     {/* Checkerboard background */}
                     <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/transparent-square-tiles.png')] opacity-30 z-0"></div>
                     {/* Color preview */}
                     <div className="absolute inset-0 z-10" style={{backgroundColor: color}}></div>
                </button>
                <input 
                    type="text" 
                    value={color} 
                    onChange={(e) => { onChange(e.target.value); }}
                    className="flex-1 bg-black/20 border border-white/10 text-xs p-2.5 rounded-lg text-white font-mono focus:border-purple-500/50 focus:bg-black focus:outline-none transition-colors"
                    placeholder="#HEX or rgba()"
                />
            </div>

            {isOpen && (
                <div className="absolute top-full left-0 mt-3 bg-gray-900/95 backdrop-blur-xl p-5 rounded-2xl shadow-2xl border border-white/10 w-72 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                    
                    {/* Base Color Picker */}
                    <div className="mb-5">
                        <label className="text-[10px] uppercase text-gray-400 font-bold mb-2 block tracking-wider">Base Color</label>
                        <input 
                            type="color" 
                            value={currentHex}
                            onChange={(e) => handleHexChange(e.target.value)}
                            className="w-full h-10 rounded-lg cursor-pointer border-0 p-0 bg-transparent"
                        />
                    </div>

                    {/* Alpha Slider */}
                    <div className="mb-6">
                        <div className="flex justify-between text-[10px] uppercase text-gray-400 font-bold mb-2 tracking-wider">
                            <span>Opacity</span>
                            <span className="text-white">{Math.round(rgba.a * 100)}%</span>
                        </div>
                        <div className="relative h-4 w-full rounded-full overflow-hidden border border-white/20 shadow-inner">
                            {/* Checkerboard underlay */}
                            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/transparent-square-tiles.png')] opacity-30"></div>
                            {/* Gradient overlay showing fade */}
                            <div 
                                className="absolute inset-0" 
                                style={{background: `linear-gradient(to right, transparent, ${currentHex})`}}
                            ></div>
                            <input 
                                type="range" 
                                min="0" max="1" step="0.01"
                                value={rgba.a}
                                onChange={(e) => handleAlphaChange(parseFloat(e.target.value))}
                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                            />
                        </div>
                    </div>

                    {/* Swatches */}
                    <div className="flex items-center justify-between mb-3 mt-2 border-t border-white/5 pt-3">
                        <div className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Swatches</div>
                        <button onClick={() => onSaveColor(color)} className="text-[10px] bg-white/10 hover:bg-white/20 p-1.5 rounded text-white border border-white/10 transition-all" title="Save Current">
                           <Plus size={12}/>
                        </button>
                    </div>

                    <div className="grid grid-cols-7 gap-2">
                        {savedColors.map((c, i) => (
                            <div key={i} className="group relative w-7 h-7">
                                <button 
                                    onClick={() => onChange(c)}
                                    className="w-full h-full rounded-full border border-white/20 shadow-sm relative overflow-hidden hover:scale-110 transition-transform"
                                >
                                     <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/transparent-square-tiles.png')] opacity-30"></div>
                                     <div className="absolute inset-0" style={{backgroundColor: c}}></div>
                                </button>
                                <button 
                                    onClick={(e) => { e.stopPropagation(); onDeleteColor(c); }}
                                    className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity z-20 scale-75 shadow-md"
                                >
                                    <X size={10}/>
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default ColorPicker;
