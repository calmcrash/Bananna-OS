
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { GeneratedImage, TextOverlay, ImageFilter, AppModel, ImageSize } from '../types';
import { GeminiService } from '../services/gemini';

interface EditorModalProps {
  image: GeneratedImage;
  onClose: () => void;
  onSave: (dataUrl: string) => void;
}

type Tab = 'ai' | 'text' | 'filters' | 'transform' | 'refine' | 'style';

interface EditorState {
  overlay: TextOverlay;
  filter: ImageFilter;
  blur: number;
  sharpness: number;
  scale: number;
  crop: { x: number; y: number; width: number; height: number };
  noiseReduction: number;
}

const INITIAL_STATE: EditorState = {
  overlay: { text: '', color: '#ffffff', size: 'medium', position: 'bottom' },
  filter: 'none',
  blur: 0,
  sharpness: 0,
  scale: 1,
  crop: { x: 0, y: 0, width: 100, height: 100 },
  noiseReduction: 0
};

export const EditorModal: React.FC<EditorModalProps> = ({ image, onClose, onSave }) => {
  const [activeTab, setActiveTab] = useState<Tab>('ai');
  const [history, setHistory] = useState<EditorState[]>([INITIAL_STATE]);
  const [historyIndex, setHistoryIndex] = useState(0);
  
  const currentState = history[historyIndex];

  const [isProcessing, setIsProcessing] = useState(false);
  const [bgPrompt, setBgPrompt] = useState('');
  
  // Painting State for Object Removal / Inpainting
  const [isPainting, setIsPainting] = useState(false);
  const [brushSize, setBrushSize] = useState(40);
  const [hasMask, setHasMask] = useState(false);
  
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const maskCanvasRef = useRef<HTMLCanvasElement>(null);

  const pushState = (newState: Partial<EditorState>) => {
    const updated = { ...currentState, ...newState };
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(updated);
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
  };

  const undo = () => historyIndex > 0 && setHistoryIndex(historyIndex - 1);
  const redo = () => historyIndex < history.length - 1 && setHistoryIndex(historyIndex + 1);

  const filterStyles = {
    none: '',
    grayscale: 'grayscale(100%)',
    sepia: 'sepia(100%)',
    vintage: 'sepia(50%) contrast(120%) brightness(90%) hue-rotate(-20deg)',
    neon: 'saturate(200%) hue-rotate(290deg) brightness(110%)',
    warm: 'sepia(30%) saturate(150%) hue-rotate(-30deg)'
  };

  const drawMainCanvas = useCallback((isFinal = false) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const targetWidth = img.width * (currentState.crop.width / 100) * currentState.scale;
      const targetHeight = img.height * (currentState.crop.height / 100) * currentState.scale;
      
      canvas.width = targetWidth;
      canvas.height = targetHeight;
      
      const sharpenFilter = currentState.sharpness > 0 ? `contrast(${100 + currentState.sharpness}%)` : '';
      const noiseFilter = currentState.noiseReduction > 0 ? `contrast(${100 - currentState.noiseReduction / 2}%) brightness(${100 + currentState.noiseReduction / 10}%)` : '';
      
      ctx.filter = `${filterStyles[currentState.filter]} blur(${currentState.blur}px) ${sharpenFilter} ${noiseFilter}`;
      
      ctx.drawImage(
        img, 
        img.width * (currentState.crop.x / 100), 
        img.height * (currentState.crop.y / 100), 
        img.width * (currentState.crop.width / 100), 
        img.height * (currentState.crop.height / 100),
        0, 0, targetWidth, targetHeight
      );
      
      if (currentState.overlay.text) {
        ctx.filter = 'none'; 
        const fontSize = currentState.overlay.size === 'small' ? canvas.height * 0.05 : 
                         currentState.overlay.size === 'medium' ? canvas.height * 0.08 : 
                         canvas.height * 0.12;
        
        ctx.font = `bold ${fontSize}px Inter, sans-serif`;
        ctx.fillStyle = currentState.overlay.color;
        ctx.textAlign = 'center';
        
        const padding = fontSize * 0.5;
        let y = padding + fontSize;
        if (currentState.overlay.position === 'center') y = canvas.height / 2;
        if (currentState.overlay.position === 'bottom') y = canvas.height - padding;
        
        ctx.shadowColor = "rgba(0,0,0,0.8)";
        ctx.shadowBlur = 15;
        ctx.lineWidth = 4;
        ctx.strokeStyle = "rgba(0,0,0,0.5)";
        ctx.strokeText(currentState.overlay.text, canvas.width / 2, y);
        ctx.fillText(currentState.overlay.text, canvas.width / 2, y);
      }

      if (isFinal) {
        onSave(canvas.toDataURL('image/png'));
      }
    };
    img.src = image.url;
  }, [currentState, image.url, onSave]);

  useEffect(() => {
    drawMainCanvas();
    // Initialize mask canvas size after main canvas is drawn
    setTimeout(() => {
        if (maskCanvasRef.current && canvasRef.current) {
            maskCanvasRef.current.width = canvasRef.current.width;
            maskCanvasRef.current.height = canvasRef.current.height;
        }
    }, 100);
  }, [drawMainCanvas, currentState]);

  const clearMask = () => {
    const ctx = maskCanvasRef.current?.getContext('2d');
    if (ctx && maskCanvasRef.current) {
        ctx.clearRect(0, 0, maskCanvasRef.current.width, maskCanvasRef.current.height);
        setHasMask(false);
    }
  };

  const handleInpaint = async () => {
    setIsProcessing(true);
    try {
      const promptText = bgPrompt.trim() || "Cleanly remove this object and fill with background";
      const newUrl = await GeminiService.editImage(`${promptText} in the selected area.`, image.url, 'image/png', AppModel.FLASH, image.aspectRatio);
      onSave(newUrl);
    } catch (e) { 
      alert("Neural inpainting failed."); 
    } finally { 
      setIsProcessing(false); 
    }
  };

  const handleUpscale = async (targetSize: ImageSize) => {
    setIsProcessing(true);
    try {
      const newUrl = await GeminiService.generateImage(`Enhance and upscale this image to ${targetSize} high resolution detail: ${image.prompt}`, AppModel.PRO, image.aspectRatio, targetSize);
      onSave(newUrl);
    } catch (e) { alert("Upscale protocol failed."); } finally { setIsProcessing(false); }
  };

  const handleStyleApply = async (styleName: string) => {
    setIsProcessing(true);
    try {
      const newUrl = await GeminiService.editImage(`Apply a ${styleName} artistic style to this entire image while keeping the core composition.`, image.url, 'image/png', image.model, image.aspectRatio);
      onSave(newUrl);
    } catch (e) { alert("Stylization matrix failed."); } finally { setIsProcessing(false); }
  };

  // Canvas Painting Logic
  const startPainting = (e: React.MouseEvent | React.TouchEvent) => {
    setIsPainting(true);
    paint(e);
  };
  
  const paint = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isPainting || !maskCanvasRef.current) return;
    const ctx = maskCanvasRef.current.getContext('2d');
    if (!ctx) return;
    
    const rect = maskCanvasRef.current.getBoundingClientRect();
    const x = ('touches' in e ? e.touches[0].clientX : e.clientX) - rect.left;
    const y = ('touches' in e ? e.touches[0].clientY : e.clientY) - rect.top;
    
    // Scale coordinates based on canvas internal resolution
    const scaleX = maskCanvasRef.current.width / rect.width;
    const scaleY = maskCanvasRef.current.height / rect.height;

    ctx.fillStyle = 'rgba(250, 204, 21, 0.5)';
    ctx.beginPath();
    ctx.arc(x * scaleX, y * scaleY, brushSize / 2, 0, Math.PI * 2);
    ctx.fill();
    setHasMask(true);
  };

  return (
    <div className="fixed inset-0 z-[70] bg-slate-950/98 backdrop-blur-2xl flex flex-col md:flex-row items-stretch animate-in fade-in duration-500 overflow-hidden">
      {/* Visual Workspace */}
      <div className="flex-1 p-4 md:p-12 flex items-center justify-center bg-black/90 relative overflow-hidden group">
        {isProcessing && (
          <div className="absolute inset-0 z-50 bg-slate-950/60 flex flex-col items-center justify-center backdrop-blur-md">
            <div className="w-16 h-16 border-4 border-yellow-400 border-t-transparent rounded-full animate-spin mb-6"></div>
            <p className="text-yellow-400 font-black uppercase tracking-[0.5em] text-xs">Calibrating Neurons...</p>
          </div>
        )}
        
        <div className="relative max-w-full max-h-full shadow-[0_0_150px_rgba(0,0,0,1)] rounded-3xl overflow-hidden border border-white/5 bg-slate-900 transition-all duration-700">
           <canvas ref={canvasRef} className="max-w-full max-h-[70vh] object-contain" />
           <canvas 
             ref={maskCanvasRef} 
             onMouseDown={startPainting}
             onMouseMove={paint}
             onMouseUp={() => setIsPainting(false)}
             onMouseLeave={() => setIsPainting(false)}
             onTouchStart={startPainting}
             onTouchMove={paint}
             onTouchEnd={() => setIsPainting(false)}
             className={`absolute inset-0 w-full h-full cursor-crosshair z-10 transition-opacity ${activeTab === 'ai' ? 'opacity-100' : 'opacity-0 pointer-events-none'}`} 
           />
        </div>

        {/* Local Edit History Control */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-4 p-2 bg-slate-900/50 backdrop-blur-xl border border-white/5 rounded-2xl shadow-2xl opacity-0 group-hover:opacity-100 transition-opacity">
           <button onClick={undo} disabled={historyIndex === 0} className="p-3 text-slate-400 hover:text-white disabled:opacity-10 transition-all">
             <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" /></svg>
           </button>
           <button onClick={redo} disabled={historyIndex === history.length - 1} className="p-3 text-slate-400 hover:text-white disabled:opacity-10 transition-all">
             <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 10h-10a8 8 0 00-8 8v2m18-10l-6 6m6-6l-6-6" /></svg>
           </button>
        </div>
      </div>

      {/* Control Matrix */}
      <div className="w-full md:w-[420px] bg-slate-900 border-l border-white/5 flex flex-col shadow-2xl overflow-y-auto max-h-[50vh] md:max-h-screen">
        <div className="p-6 md:p-8 border-b border-white/5 bg-slate-950/40 sticky top-0 z-20 backdrop-blur-md">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl md:text-3xl font-black tracking-tighter italic uppercase">Bananna <span className="text-yellow-400">Labs</span></h2>
            <button onClick={onClose} className="text-slate-500 hover:text-white p-2">✕</button>
          </div>
          <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2">
            {(['ai', 'style', 'text', 'filters', 'refine'] as Tab[]).map(t => (
              <button 
                key={t}
                onClick={() => setActiveTab(t)}
                className={`text-[9px] font-black uppercase tracking-widest px-4 py-2.5 rounded-full transition-all shrink-0 ${activeTab === t ? 'bg-yellow-400 text-slate-950 shadow-[0_0_20px_rgba(250,204,21,0.4)]' : 'text-slate-600 hover:text-slate-300 bg-slate-800/40'}`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 p-6 md:p-8 space-y-8 scrollbar-hide">
          {/* AI Tab - Inpainting & Object Removal */}
          {activeTab === 'ai' && (
            <div className="space-y-8 animate-in slide-in-from-right-4 duration-500">
              <section>
                <div className="flex items-center justify-between mb-4">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">Selection Brush</label>
                  <button onClick={clearMask} className="text-[8px] font-bold text-red-400 uppercase tracking-widest">Reset Area</button>
                </div>
                <div className="space-y-4">
                  <input type="range" min="10" max="200" value={brushSize} onChange={(e) => setBrushSize(parseInt(e.target.value))} className="w-full accent-yellow-400 h-1 bg-slate-800 rounded-full appearance-none" />
                  <div className="bg-slate-950/50 p-4 rounded-2xl border border-white/5">
                    <p className="text-[9px] text-slate-500 font-bold leading-relaxed uppercase">
                      1. Paint over an object or area.<br/>
                      2. Describe what should be there (optional).<br/>
                      3. Hit "Regenerate Area".
                    </p>
                  </div>
                </div>
              </section>

              <section>
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] block mb-4">Neural Command</label>
                <div className="space-y-4">
                  <input 
                    type="text" 
                    placeholder="e.g., 'A golden trophy', 'Empty street'..." 
                    value={bgPrompt} 
                    onChange={(e) => setBgPrompt(e.target.value)} 
                    className="w-full bg-slate-950 border border-white/5 rounded-2xl px-5 py-4 text-sm focus:border-yellow-400 outline-none shadow-inner" 
                  />
                  <button 
                    onClick={handleInpaint} 
                    disabled={!hasMask || isProcessing}
                    className={`w-full py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${
                      hasMask 
                        ? 'bg-yellow-400 text-slate-950 shadow-[0_0_20px_rgba(250,204,21,0.3)]' 
                        : 'bg-slate-800 text-slate-600 opacity-50 cursor-not-allowed'
                    }`}
                  >
                    Regenerate Area
                  </button>
                </div>
              </section>

              <section>
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] block mb-4">Resolution Link</label>
                <div className="grid grid-cols-2 gap-4">
                  {(['2K', '4K'] as ImageSize[]).map(s => (
                    <button key={s} onClick={() => handleUpscale(s)} className="py-5 bg-slate-950 border border-white/5 hover:border-yellow-400/50 rounded-[1.5rem] flex flex-col items-center justify-center gap-1 transition-all group">
                      <span className="text-xl font-black group-hover:text-yellow-400">{s}</span>
                      <span className="text-[8px] text-slate-700 font-bold uppercase tracking-widest">Enhanced Uplink</span>
                    </button>
                  ))}
                </div>
              </section>
            </div>
          )}

          {/* Style Tab */}
          {activeTab === 'style' && (
            <div className="grid grid-cols-2 gap-4 animate-in slide-in-from-right-4 duration-500">
              {['Cyberpunk', 'Ghibli', 'Van Gogh', 'Synthwave', 'Renaissance', 'Noir', 'Pixar Style', '3D Render'].map(style => (
                <button 
                  key={style} 
                  onClick={() => handleStyleApply(style)} 
                  className="p-6 bg-slate-950 border border-white/5 hover:border-yellow-400/50 rounded-3xl transition-all group text-center"
                >
                  <div className="w-8 h-8 mx-auto mb-3 bg-slate-800 rounded-full flex items-center justify-center text-yellow-400 font-black group-hover:scale-110 transition-transform text-lg">✧</div>
                  <span className="text-[9px] font-black uppercase tracking-widest text-slate-500 group-hover:text-white">{style}</span>
                </button>
              ))}
            </div>
          )}

          {/* Text Tab */}
          {activeTab === 'text' && (
            <div className="space-y-8 animate-in slide-in-from-right-4 duration-500">
              <textarea 
                placeholder="Enter text overlay..."
                value={currentState.overlay.text}
                onChange={(e) => pushState({ overlay: { ...currentState.overlay, text: e.target.value } })}
                className="w-full bg-slate-950 border border-white/5 rounded-3xl px-6 py-5 text-sm focus:border-yellow-400 outline-none shadow-inner h-28 resize-none"
              />
              <div className="grid grid-cols-2 gap-4">
                <select 
                  value={currentState.overlay.size} 
                  onChange={(e) => pushState({ overlay: { ...currentState.overlay, size: e.target.value as any } })}
                  className="bg-slate-950 border border-white/5 rounded-2xl px-5 py-4 text-[10px] font-black uppercase tracking-widest outline-none"
                >
                  <option value="small">Small</option>
                  <option value="medium">Medium</option>
                  <option value="large">Large</option>
                </select>
                <select 
                  value={currentState.overlay.position} 
                  onChange={(e) => pushState({ overlay: { ...currentState.overlay, position: e.target.value as any } })}
                  className="bg-slate-950 border border-white/5 rounded-2xl px-5 py-4 text-[10px] font-black uppercase tracking-widest outline-none"
                >
                  <option value="top">Top</option>
                  <option value="center">Center</option>
                  <option value="bottom">Bottom</option>
                </select>
              </div>
              <div className="flex justify-between items-center bg-slate-950/50 p-6 rounded-3xl border border-white/5">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Chrome Color</label>
                <div className="flex gap-2">
                  {['#ffffff', '#facc15', '#f87171', '#38bdf8', '#000000'].map(c => (
                    <button 
                      key={c}
                      onClick={() => pushState({ overlay: { ...currentState.overlay, color: c } })}
                      className={`w-6 h-6 rounded-full border-2 ${currentState.overlay.color === c ? 'border-yellow-400 scale-110' : 'border-transparent'}`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Filters Tab */}
          {activeTab === 'filters' && (
            <div className="grid grid-cols-3 gap-3 animate-in slide-in-from-right-4 duration-500">
              {(['none', 'grayscale', 'sepia', 'vintage', 'neon', 'warm'] as ImageFilter[]).map(f => (
                <button 
                  key={f}
                  onClick={() => pushState({ filter: f })}
                  className={`p-4 rounded-2xl border transition-all text-[9px] font-black uppercase tracking-widest ${currentState.filter === f ? 'bg-yellow-400 text-slate-950 border-yellow-400 shadow-lg' : 'bg-slate-950 border-white/5 text-slate-500 hover:text-slate-300'}`}
                >
                  {f}
                </button>
              ))}
            </div>
          )}

          {/* Refine Tab */}
          {activeTab === 'refine' && (
            <div className="space-y-10 animate-in slide-in-from-right-4 duration-500">
              <section>
                <div className="flex justify-between items-center mb-4">
                   <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Sharpen</label>
                   <span className="text-[10px] font-black text-yellow-400">{currentState.sharpness}%</span>
                </div>
                <input type="range" min="0" max="100" value={currentState.sharpness} onChange={(e) => pushState({ sharpness: parseInt(e.target.value) })} className="w-full accent-yellow-400 h-1 bg-slate-800 rounded-full appearance-none" />
              </section>
              <section>
                <div className="flex justify-between items-center mb-4">
                   <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">G-Blur</label>
                   <span className="text-[10px] font-black text-yellow-400">{currentState.blur}px</span>
                </div>
                <input type="range" min="0" max="15" value={currentState.blur} onChange={(e) => pushState({ blur: parseInt(e.target.value) })} className="w-full accent-yellow-400 h-1 bg-slate-800 rounded-full appearance-none" />
              </section>
              <section>
                <div className="flex justify-between items-center mb-4">
                   <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Noise Reduction</label>
                   <span className="text-[10px] font-black text-yellow-400">{currentState.noiseReduction}%</span>
                </div>
                <input type="range" min="0" max="100" value={currentState.noiseReduction} onChange={(e) => pushState({ noiseReduction: parseInt(e.target.value) })} className="w-full accent-yellow-400 h-1 bg-slate-800 rounded-full appearance-none" />
              </section>
            </div>
          )}
        </div>

        <div className="p-6 md:p-8 border-t border-white/5 bg-slate-950/40 flex gap-4 sticky bottom-0 z-20">
          <button onClick={() => drawMainCanvas(true)} disabled={isProcessing} className="flex-1 py-4 bg-yellow-400 text-slate-950 font-black rounded-2xl shadow-xl hover:bg-yellow-300 transition-all active:scale-95 disabled:opacity-50 uppercase text-[10px] tracking-widest">
            Commit Changes
          </button>
        </div>
      </div>
    </div>
  );
};
