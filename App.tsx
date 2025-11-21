
import React, { useState, useRef, useEffect } from 'react';
import { Layer, LayerType, ExportSettings, BackgroundLayer, ParticleSystemLayer, TextLayer, Bars3DLayer, ImageLayer, LyricsLayer, ButterchurnLayer, NoiseLayer, DEFAULT_FONTS } from './types';
import { DEFAULT_BACKGROUND, DEFAULT_PARTICLES, DEFAULT_TEXT, DEFAULT_BARS, SAMPLE_AUDIO_URL, DEFAULT_LAYER_SHADOWS } from './constants';
import Sidebar from './components/Sidebar';
import ControlPanel from './components/ControlPanel';
import VisualizerCanvas from './components/VisualizerCanvas';
import { audioController } from './services/audioService';
import { saveProject, loadProject } from './services/storageService';
import { Play, Pause, Download, Save, FolderOpen, Monitor, Smartphone, Music, Check, ArrowRight, XOctagon, RefreshCw, Zap } from 'lucide-react';

const App: React.FC = () => {
  const [layers, setLayers] = useState<Layer[]>([DEFAULT_BACKGROUND, DEFAULT_PARTICLES, DEFAULT_TEXT]);
  const [selectedId, setSelectedId] = useState<string | null>('particles-1');
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [audioName, setAudioName] = useState<string | null>(null);
  const [exportSettings, setExportSettings] = useState<ExportSettings>({
      width: 1920, height: 1080, fps: 60, format: 'video/mp4', bitrate: 16000000
  });
  
  const [step, setStep] = useState<'startup' | 'main' | 'export'>('startup');
  const [startupRes, setStartupRes] = useState<{w: number, h: number} | null>(null);
  
  const [isRecording, setIsRecording] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  
  const [savedColors, setSavedColors] = useState<string[]>(['#ffffff', '#000000', '#ff0000', '#00ff00', '#0000ff']);
  
  // Key to force re-mounting the visualizer to clear GPU memory/state
  const [rendererKey, setRendererKey] = useState(0);

  const audioRef = useRef<HTMLAudioElement>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  // Mobile Blocker Check
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
      const checkMobile = () => setIsMobile(window.innerWidth < 1024);
      checkMobile();
      window.addEventListener('resize', checkMobile);
      return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Auto Loop Effect
  useEffect(() => {
      if (audioRef.current) {
          // Loop is enabled for preview, disabled during export via logic below
          audioRef.current.loop = !isRecording;
      }
  }, [audioUrl, isRecording]);

  // --- EXPORT PROGRESS TRACKER ---
  useEffect(() => {
    let interval: number | undefined;
    
    if (isRecording && audioRef.current) {
        interval = window.setInterval(() => {
            const audio = audioRef.current;
            if (!audio) return;
            
            const duration = audio.duration;
            const currentTime = audio.currentTime;
            
            if (duration > 0) {
                const percent = (currentTime / duration) * 100;
                setExportProgress(Math.min(percent, 99)); // Hold at 99 until stop
            }

            if (audio.ended) {
                stopRecording();
            }
        }, 100);
    }

    return () => {
        if (interval) clearInterval(interval);
    };
  }, [isRecording]);

  const handleAudioUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if(file) {
          setAudioFile(file);
          const url = URL.createObjectURL(file);
          setAudioUrl(url);
          setAudioName(file.name);
          setIsPlaying(false);
          if (audioRef.current) {
             audioRef.current.src = url;
             audioRef.current.load();
          }
      }
  };

  const handleSampleAudio = () => {
      setAudioUrl(SAMPLE_AUDIO_URL);
      setAudioName("Demo Track: Rice Racer");
      setAudioFile(null);
      setIsPlaying(false);
  };

  const finishStartup = () => {
      if (startupRes && audioUrl) {
          setExportSettings(prev => ({...prev, width: startupRes.w, height: startupRes.h}));
          setStep('main');
      }
  };

  const handleAddLayer = (type: LayerType) => {
      const id = `${type}-${Date.now()}`;
      let newLayer: Layer;
      // Helper for fresh shadows
      const defaultShadow = JSON.parse(JSON.stringify(DEFAULT_LAYER_SHADOWS));

      switch(type) {
          case LayerType.BARS_3D: newLayer = {...DEFAULT_BARS, id, name: '3D FX'}; break;
          case LayerType.IMAGE_LOGO: 
            newLayer = { 
                type: LayerType.IMAGE_LOGO, 
                id, 
                name: 'Logo', 
                visible: true, 
                reactivity: 0.2, 
                opacity: 1, 
                blendMode: 'source-over', 
                image: null, 
                x: 50, 
                y: 50, 
                width: 200, 
                rotation: 0, 
                beatScale: 0.5, 
                shadow: defaultShadow,
                blurAmount: 0,
                blurBrightness: 1,
                blurOpacity: 1
            }; 
            break;
          case LayerType.TEXT: newLayer = {...DEFAULT_TEXT, id, name:'New Text'}; break;
          case LayerType.PARTICLES: newLayer = {...DEFAULT_PARTICLES, id, name:'Particles'}; break;
          case LayerType.LYRICS: newLayer = { type: LayerType.LYRICS, id, name: 'Lyrics', visible: true, reactivity: 0, opacity: 1, blendMode: 'source-over', textLines: ['Enter Lyrics Here', 'Line 2', 'Line 3'], fontFamily: 'Inter', fontSize: 60, color: 'white', y: 80, mode: 'beat_switch', shadow: defaultShadow }; break;
          case LayerType.BUTTERCHURN: newLayer = { type: LayerType.BUTTERCHURN, id, name: 'Trip FX', visible: true, reactivity: 0, opacity: 0.95, blendMode: 'screen', zoom: 1.01, rotate: 0.001, decay: 0.9, colorShift: 0, shadow: defaultShadow }; break;
          case LayerType.NOISE: newLayer = { type: LayerType.NOISE, id, name: 'Static', visible: true, reactivity: 0, opacity: 1, blendMode: 'overlay', intensity: 0.2, color: '#ffffff', shadow: defaultShadow }; break;
          default: newLayer = {...DEFAULT_BACKGROUND, id, name:'Backdrop', bgType:'gradient'};
      }
      setLayers([...layers, newLayer]);
      setSelectedId(id);
  };

  const handleMoveLayer = (id: string, dir: 'up' | 'down') => {
      const index = layers.findIndex(l => l.id === id);
      if (index === -1) return;
      const newLayers = [...layers];
      if (dir === 'up' && index < newLayers.length - 1) {
          [newLayers[index], newLayers[index+1]] = [newLayers[index+1], newLayers[index]];
      } else if (dir === 'down' && index > 0) {
          [newLayers[index], newLayers[index-1]] = [newLayers[index-1], newLayers[index]];
      }
      setLayers(newLayers);
  };

  const startExport = async () => {
      if(!canvasRef.current || !audioRef.current) {
          alert("Canvas or Audio not ready");
          return;
      }
      
      try {
        // 1. Ensure Audio Context is Running and Initialized
        let audioCtx = audioController.getContext();
        
        // If user never played audio, controller might not be init
        if (!audioCtx) {
            audioController.init(audioRef.current);
            audioCtx = audioController.getContext();
        }
        
        if (audioCtx && audioCtx.state === 'suspended') {
            await audioCtx.resume();
        }

        if (!audioCtx) {
            alert("Could not initialize audio context.");
            return;
        }

        // 2. Prepare MediaRecorder with Best Supported Mime
        const types = [
            "video/webm;codecs=vp9",
            "video/webm;codecs=vp8",
            "video/webm;codecs=h264",
            "video/webm",
            "video/mp4" 
        ];
        
        let selectedMime = types.find(t => MediaRecorder.isTypeSupported(t));
        if (!selectedMime) {
            console.warn("No optimal codec found, falling back to default.");
            selectedMime = "video/webm"; // Fallback
        }
        
        console.log(`Using MIME: ${selectedMime}`);

        // 3. Reset State
        setExportProgress(0);
        setIsRecording(true);
        chunksRef.current = [];

        // 4. Capture Streams
        let stream;
        try {
            stream = canvasRef.current.captureStream(exportSettings.fps);
        } catch (err) {
            console.error("Canvas Security Error:", err);
            alert("Security Error: The canvas has been tainted by cross-origin data (likely an external image without CORS headers). Please use only local images or supported presets.");
            setIsRecording(false);
            return;
        }

        const dest = audioCtx.createMediaStreamDestination();
        const source = audioController.getSource();
        
        // IMPORTANT: Ensure the audio source is connected to the recording destination
        if (source) {
            source.connect(dest);
        } else {
            // Fallback if source is missing (shouldn't happen if init called)
             audioController.init(audioRef.current);
             audioController.getSource()?.connect(dest);
        }
        
        const combined = new MediaStream([...stream.getVideoTracks(), ...dest.stream.getAudioTracks()]);
        
        const recorder = new MediaRecorder(combined, { 
            mimeType: selectedMime, 
            videoBitsPerSecond: exportSettings.bitrate 
        });
        
        recorder.ondataavailable = e => { 
            if(e.data.size > 0) chunksRef.current.push(e.data); 
        };
        
        recorder.onstop = () => {
            const blob = new Blob(chunksRef.current, {type: selectedMime});
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `fateviz_export_${Date.now()}.${selectedMime?.includes('mp4') ? 'mp4' : 'webm'}`;
            a.click();
            
            // Cleanup
            setStep('main');
            setIsRecording(false);
            setExportProgress(0);
            setIsPlaying(false);
            
            // Reset audio loop
            if(audioRef.current) {
                audioRef.current.loop = true;
            }
        };
        
        recorder.start();
        mediaRecorderRef.current = recorder;
        
        // 5. Start Playback from beginning
        audioRef.current.currentTime = 0;
        await audioRef.current.play();
        setIsPlaying(true);

      } catch(e) { 
          alert("Export failed. Please check console for details."); 
          console.error(e); 
          setIsRecording(false);
      }
  };
  
  const stopRecording = () => { 
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
          mediaRecorderRef.current.stop(); 
      }
      if (audioRef.current) {
          audioRef.current.pause();
      }
  };

  const getResolutionOptions = () => {
      const aspectRatio = exportSettings.width / exportSettings.height;
      // Determine if portrait (AR < 1) or landscape (AR >= 1)
      const isLandscape = aspectRatio >= 1;
      
      // Base resolutions (heights for landscape, widths for portrait)
      const bases = [240, 360, 480, 720, 1080, 2160];
      
      return bases.map(p => {
          if (isLandscape) {
              return { label: `${p}p`, w: Math.round(p * aspectRatio), h: p };
          } else {
              return { label: `${p}p`, w: p, h: Math.round(p / aspectRatio) };
          }
      });
  };

  // Mobile Overlay
  if (isMobile) {
      return (
          <div className="fixed inset-0 z-[9999] bg-[#050505] text-white flex flex-col items-center justify-center p-8 text-center overflow-hidden">
              <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-purple-900/20 blur-[100px] animate-pulse"/>
              <XOctagon size={64} className="text-red-500 mb-6 relative z-10" />
              <h1 className="text-3xl font-bold mb-3 relative z-10 font-orbitron tracking-wide">DESKTOP ONLY</h1>
              <p className="text-gray-400 max-w-sm relative z-10 leading-relaxed">FateViz requires a large display and powerful processor for real-time 3D rendering. Please access this application on a desktop computer.</p>
          </div>
      );
  }

  return (
    <div className="fixed inset-0 bg-[#050505] text-white font-sans overflow-hidden selection:bg-purple-500/50 selection:text-white">
      {/* Ambient Background Mesh */}
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
          <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] rounded-full bg-purple-900/10 blur-[120px] animate-float" />
          <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] rounded-full bg-blue-900/10 blur-[120px] animate-float-delayed" />
          <div className="absolute top-[40%] left-[40%] w-[30%] h-[30%] rounded-full bg-fuchsia-900/10 blur-[100px] animate-pulse" />
      </div>

      {/* Startup Modal - Shown only at start */}
      {step === 'startup' && (
         <div className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
             <div className="bg-black/40 backdrop-blur-xl border border-white/10 rounded-3xl p-10 max-w-3xl w-full shadow-2xl shadow-purple-900/20 relative overflow-hidden">
                 <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-purple-500 to-transparent opacity-50"></div>
                 
                 <div className="text-center mb-10">
                    <h1 className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white via-purple-200 to-white tracking-tighter mb-2 font-orbitron">FATE VIZ</h1>
                    <p className="text-gray-400 tracking-widest text-sm uppercase font-medium">Professional Audio Visualization Suite</p>
                 </div>

                 <div className="grid md:grid-cols-2 gap-8 mb-8">
                     <div className="space-y-4">
                         <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest flex items-center gap-2"><Monitor size={14}/> Canvas Format</h3>
                         <div className="grid grid-cols-2 gap-3">
                             <button onClick={() => setStartupRes({w: 1920, h: 1080})} className={`group p-5 rounded-xl border transition-all duration-300 text-center relative overflow-hidden ${startupRes?.w === 1920 ? 'bg-purple-500/20 border-purple-500 shadow-[0_0_20px_rgba(168,85,247,0.2)]' : 'bg-white/5 border-white/5 hover:bg-white/10 hover:border-white/20'}`}>
                                 <div className={`font-bold mb-1 transition-colors ${startupRes?.w === 1920 ? 'text-white' : 'text-gray-300 group-hover:text-white'}`}>16:9</div>
                                 <div className="text-[10px] text-gray-500 uppercase tracking-wider">Widescreen</div>
                             </button>
                             <button onClick={() => setStartupRes({w: 1080, h: 1920})} className={`group p-5 rounded-xl border transition-all duration-300 text-center relative overflow-hidden ${startupRes?.w === 1080 ? 'bg-purple-500/20 border-purple-500 shadow-[0_0_20px_rgba(168,85,247,0.2)]' : 'bg-white/5 border-white/5 hover:bg-white/10 hover:border-white/20'}`}>
                                 <div className={`font-bold mb-1 transition-colors ${startupRes?.w === 1080 ? 'text-white' : 'text-gray-300 group-hover:text-white'}`}>9:16</div>
                                 <div className="text-[10px] text-gray-500 uppercase tracking-wider">Portrait</div>
                             </button>
                         </div>
                     </div>
                     <div className="space-y-4">
                         <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest flex items-center gap-2"><Music size={14}/> Soundtrack</h3>
                         <div className="flex flex-col gap-3">
                             <label className={`flex-1 cursor-pointer p-4 rounded-xl border flex items-center justify-between gap-2 transition-all ${audioName && audioUrl !== SAMPLE_AUDIO_URL ? 'bg-purple-500/20 border-purple-500 text-white' : 'bg-white/5 border-white/5 text-gray-400 hover:bg-white/10 hover:border-white/20'}`}>
                                 <div className="flex items-center gap-3">
                                     <FolderOpen size={18}/> 
                                     <span className="text-sm font-medium truncate max-w-[180px]">{audioName || "Upload File"}</span>
                                 </div>
                                 <input type="file" accept="audio/*" className="hidden" onChange={handleAudioUpload}/>
                             </label>
                             <button onClick={handleSampleAudio} className={`flex-1 p-4 rounded-xl border flex items-center justify-between gap-2 transition-all ${audioUrl === SAMPLE_AUDIO_URL ? 'bg-purple-500/20 border-purple-500 text-white' : 'bg-white/5 border-white/5 text-gray-400 hover:bg-white/10 hover:border-white/20'}`}>
                                 <div className="flex items-center gap-3">
                                     <Zap size={18}/>
                                     <span className="text-sm font-medium">Use Sample Track</span>
                                 </div>
                                 {audioUrl === SAMPLE_AUDIO_URL && <Check size={16} className="text-purple-400"/>}
                             </button>
                         </div>
                     </div>
                 </div>
                 
                 <button disabled={!startupRes || !audioUrl} onClick={finishStartup} className={`w-full py-5 rounded-xl font-bold text-lg flex items-center justify-center gap-3 transition-all duration-300 ${(startupRes && audioUrl) ? 'bg-gradient-to-r from-blue-600 to-purple-600 hover:scale-[1.02] hover:shadow-[0_0_30px_rgba(147,51,234,0.4)] text-white' : 'bg-white/5 border border-white/5 text-gray-600 cursor-not-allowed'}`}>
                     Start Creating <ArrowRight size={20}/>
                 </button>
             </div>
         </div>
      )}

      {/* Main Workspace - Always Rendered when NOT in Startup (Includes Export Mode) */}
      {step !== 'startup' && (
        <div className="flex h-full w-full relative z-10">
          {/* Sidebar Container */}
          <Sidebar layers={layers} selectedId={selectedId} onSelect={setSelectedId} onAdd={handleAddLayer} onRemove={id => {setLayers(layers.filter(l=>l.id!==id)); if(selectedId===id) setSelectedId(null);}} onToggleVisibility={id => setLayers(layers.map(l=>l.id===id?{...l,visible:!l.visible}:l))} onMove={handleMoveLayer} onSetLayers={setLayers} />
          
          {/* Main Content Area */}
          <div className="flex-1 flex flex-col relative min-w-0">
             
             {/* Floating Glass Header - Hidden during Export */}
             {step === 'main' && (
                 <div className="absolute top-4 left-4 right-4 h-16 bg-black/40 backdrop-blur-md border border-white/10 rounded-2xl flex items-center justify-between px-6 z-20 shadow-lg shadow-black/20">
                     {/* Left Controls */}
                     <div className="flex items-center gap-3">
                         <button onClick={() => saveProject('My Project', layers)} className="p-2.5 hover:bg-white/10 rounded-lg text-gray-400 hover:text-white transition-colors" title="Save Project"><Save size={18}/></button>
                         <label className="p-2.5 hover:bg-white/10 rounded-lg text-gray-400 hover:text-white transition-colors cursor-pointer" title="Open Project"><FolderOpen size={18}/><input type="file" accept=".json" className="hidden" onChange={e => {if(e.target.files?.[0]) loadProject(e.target.files[0]).then(setLayers)}}/></label>
                         <div className="w-px h-6 bg-white/10 mx-1"></div>
                         <button 
                            onClick={() => setRendererKey(k => k + 1)} 
                            className="p-2.5 hover:bg-white/10 rounded-lg text-gray-400 hover:text-white transition-colors" 
                            title="Force Restart Renderer"
                         >
                            <RefreshCw size={18} />
                         </button>
                         <label className="flex items-center gap-3 px-4 py-2 bg-white/5 hover:bg-white/10 rounded-lg text-xs text-gray-200 cursor-pointer border border-white/5 transition-all ml-2 group">
                            <Music size={14} className="text-purple-400 group-hover:scale-110 transition-transform"/>
                            <span className="max-w-[150px] truncate font-medium">{audioName || "Change Audio"}</span>
                            <input type="file" accept="audio/*" className="hidden" onChange={handleAudioUpload}/>
                         </label>
                     </div>

                     {/* Center Play/Pause */}
                     <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
                         <button onClick={() => { if(audioRef.current) { isPlaying ? audioRef.current.pause() : audioRef.current.play().then(()=>audioController.init(audioRef.current!)); setIsPlaying(!isPlaying); }}} className="w-12 h-12 bg-white rounded-full flex items-center justify-center text-black hover:scale-110 hover:shadow-[0_0_20px_rgba(255,255,255,0.3)] transition-all duration-300">
                            {isPlaying ? <Pause size={20} fill="black"/> : <Play size={20} fill="black" className="ml-1"/>}
                         </button>
                     </div>

                     {/* Right Export */}
                     <button onClick={() => setStep('export')} className="px-5 py-2.5 bg-white text-black hover:bg-gray-100 rounded-lg text-sm font-bold flex items-center gap-2 shadow-lg shadow-white/10 transition-all transform hover:-translate-y-0.5">
                        <Download size={16}/> Export
                     </button>
                 </div>
             )}

             {/* Canvas Container */}
             <div className="flex-1 flex items-center justify-center overflow-hidden p-6 pt-24 relative">
                 {/* Inner Canvas Wrapper */}
                 <div className="relative shadow-[0_0_50px_rgba(0,0,0,0.5)] border border-white/10 bg-black/80 rounded-sm backdrop-blur-sm" style={{ aspectRatio: `${exportSettings.width}/${exportSettings.height}`, height: '100%', maxHeight: '85vh', maxWidth: '100%' }}>
                     <VisualizerCanvas 
                        key={rendererKey}
                        layers={layers} 
                        isPlaying={isPlaying} 
                        audioRef={audioRef} 
                        setCanvasRef={ref => canvasRef.current = ref} 
                        width={exportSettings.width} 
                        height={exportSettings.height} 
                        resetKey={rendererKey}
                     />
                 </div>
                 <audio ref={audioRef} src={audioUrl || ''} crossOrigin="anonymous" onPlay={() => setIsPlaying(true)} onPause={() => setIsPlaying(false)} />
             </div>
          </div>
          
          {/* Right Control Panel */}
          <ControlPanel 
            layer={layers.find(l => l.id === selectedId) || null} 
            onUpdate={l => setLayers(layers.map(x => x.id === l.id ? l : x))} 
            savedColors={savedColors}
            onSaveColor={(c) => setSavedColors([...savedColors, c])}
            onDeleteColor={(c) => setSavedColors(savedColors.filter(x => x !== c))}
          />
        </div>
      )}

      {/* Export Overlay - Rendered ON TOP of Main Workspace */}
      {step === 'export' && (
          <div className="fixed inset-0 z-50 flex flex-col items-center justify-center p-8 backdrop-blur-md bg-black/60 animate-in fade-in duration-300">
             {!isRecording ? (
                 <div className="bg-gray-900/80 backdrop-blur-xl p-8 rounded-2xl border border-white/10 max-w-xl w-full shadow-2xl shadow-black/50">
                     <h2 className="text-2xl font-bold mb-6 text-white font-orbitron tracking-wide border-b border-white/10 pb-4">Export Video</h2>
                     
                     <div className="bg-amber-500/10 border border-amber-500/20 p-4 rounded-lg mb-8 flex gap-3 items-start">
                        <div className="p-1 bg-amber-500/20 rounded text-amber-400"><Monitor size={16}/></div>
                        <div className="text-xs text-amber-200/80 leading-relaxed">
                           <strong>Browser Limitation:</strong> For smooth rendering, keep this tab active and visible. 
                           Frame drops may occur if the window is minimized.
                        </div>
                     </div>

                     <div className="space-y-8 mb-10">
                        <div>
                            <label className="text-[10px] font-bold text-gray-500 block mb-3 uppercase tracking-widest">Target Resolution</label>
                            <div className="grid grid-cols-4 gap-2">
                                {getResolutionOptions().map(opt => {
                                    const isSelected = exportSettings.width === opt.w && exportSettings.height === opt.h;
                                    return (
                                        <button 
                                            key={opt.label} 
                                            onClick={() => setExportSettings({...exportSettings, width: opt.w, height: opt.h})} 
                                            className={`py-2.5 rounded-lg text-xs font-medium transition-all border ${isSelected ? 'bg-purple-600 border-purple-500 text-white shadow-lg shadow-purple-500/30' : 'bg-white/5 border-white/5 text-gray-400 hover:bg-white/10 hover:text-white'}`}
                                        >
                                            <span className="block text-sm font-bold mb-0.5">{opt.label}</span>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                        <div>
                            <label className="text-[10px] font-bold text-gray-500 block mb-3 uppercase tracking-widest">Quality / Bitrate</label>
                             <div className="relative">
                                 <select value={exportSettings.bitrate} onChange={e => setExportSettings({...exportSettings, bitrate: parseInt(e.target.value)})} className="w-full bg-white/5 border border-white/10 hover:border-white/20 transition-colors p-3 rounded-lg text-white text-sm focus:outline-none focus:border-purple-500 appearance-none cursor-pointer">
                                     <option value={5000000} className="bg-gray-900 text-white">Standard (5 Mbps)</option>
                                     <option value={8000000} className="bg-gray-900 text-white">High (8 Mbps)</option>
                                     <option value={16000000} className="bg-gray-900 text-white">Ultra (16 Mbps)</option>
                                     <option value={30000000} className="bg-gray-900 text-white">Lossless-ish (30 Mbps)</option>
                                 </select>
                                 <div className="absolute right-3 top-3.5 pointer-events-none text-gray-400"><ArrowRight size={14} className="rotate-90"/></div>
                             </div>
                        </div>
                     </div>
                     <div className="flex gap-4">
                         <button onClick={() => setStep('main')} className="flex-1 py-3.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/5 text-sm font-bold text-gray-300 transition-all">Cancel</button>
                         <button onClick={startExport} className="flex-1 py-3.5 rounded-lg bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-sm font-bold text-white shadow-lg shadow-purple-500/20 transition-all transform hover:scale-[1.02]">Render Video</button>
                     </div>
                 </div>
             ) : (
                 <div className="text-center relative z-10">
                     <div className="relative mb-8 mx-auto w-24 h-24 flex items-center justify-center">
                         <div className="absolute inset-0 border-4 border-white/10 rounded-full"></div>
                         <div className="absolute inset-0 border-4 border-purple-500 rounded-full border-t-transparent animate-spin"></div>
                         <div className="font-mono font-bold text-xl">{Math.round(exportProgress)}%</div>
                     </div>
                     <h2 className="text-3xl font-bold mb-3 tracking-tight font-orbitron text-transparent bg-clip-text bg-gradient-to-b from-white to-gray-400">Rendering Video...</h2>
                     <p className="text-gray-400 text-sm mb-8">Please wait while we assemble your masterpiece.</p>
                     <button onClick={stopRecording} className="px-8 py-3 rounded-full bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 text-xs font-bold uppercase tracking-wider transition-all">Cancel</button>
                 </div>
             )}
          </div>
      )}
    </div>
  );
};

export default App;
