
import React, { useState, useRef } from 'react';
import { AppModel, AspectRatio } from '../types';
import { PromptSuggestions } from './PromptSuggestions';

interface PromptInputProps {
  onGenerate: (prompt: string, image?: { data: string; mimeType: string }) => void;
  isGenerating: boolean;
  selectedModel: AppModel;
  onModelChange: (model: AppModel) => void;
  isBatchMode: boolean;
  onToggleBatch: () => void;
  aspectRatio: AspectRatio;
  onAspectRatioChange: (ar: AspectRatio) => void;
}

export const PromptInput = ({ 
  onGenerate, 
  isGenerating, 
  selectedModel,
  onModelChange,
  isBatchMode,
  onToggleBatch,
  aspectRatio,
  onAspectRatioChange
}: PromptInputProps) => {
  const [prompt, setPrompt] = useState('');
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [showTools, setShowTools] = useState(false);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const tools = [
    { label: 'Expand Scene', prefix: 'Expand the background of this image to show ' },
    { label: 'Remove Object', prefix: 'Remove the following from this image: ' },
    { label: 'Style: Cyberpunk', suffix: ' in high-detail cyberpunk neon style' },
    { label: 'Style: Cinematic', suffix: ' as a high-budget cinematic wide shot' },
  ];

  const [progress, setProgress] = useState(0);

  React.useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isGenerating) {
      setProgress(0);
      interval = setInterval(() => {
        setProgress(prev => {
          if (prev < 90) return prev + Math.random() * 5;
          if (prev < 98) return prev + 0.1;
          return prev;
        });
      }, 200);
    } else {
      setProgress(0);
    }
    return () => clearInterval(interval);
  }, [isGenerating]);

  const applyTool = (tool: { prefix?: string; suffix?: string }) => {
    let newPrompt = prompt;
    if (tool.prefix) newPrompt = tool.prefix + newPrompt;
    if (tool.suffix) newPrompt = newPrompt + tool.suffix;
    setPrompt(newPrompt);
    setShowTools(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() && !previewImage) return;
    
    const imageToUpload = previewImage ? {
      data: previewImage,
      mimeType: 'image/png'
    } : undefined;

    onGenerate(prompt, imageToUpload);
    setPrompt('');
    setPreviewImage(null);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setPreviewImage(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const startCamera = async () => {
    setIsCameraActive(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error("Camera error:", err);
      setIsCameraActive(false);
    }
  };

  const capturePhoto = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (video && canvas) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      ctx?.drawImage(video, 0, 0);
      const dataUrl = canvas.toDataURL('image/png');
      setPreviewImage(dataUrl);
      stopCamera();
    }
  };

  const stopCamera = () => {
    const stream = videoRef.current?.srcObject as MediaStream;
    stream?.getTracks().forEach(track => track.stop());
    setIsCameraActive(false);
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 p-2 md:p-4 bg-gradient-to-t from-slate-950 via-slate-950/95 to-transparent z-40">
      <div className="max-w-4xl mx-auto w-full relative">
        {/* Removed Circular Loading Animation */}

        <PromptSuggestions onSelect={setPrompt} />
        
        <div className="space-y-2">
          {/* Camera Modal Overlay */}
          {isCameraActive && (
            <div className="fixed inset-0 z-50 bg-black flex flex-col items-center justify-center p-4">
              <video ref={videoRef} autoPlay playsInline className="w-full max-w-2xl rounded-3xl shadow-2xl bg-slate-900" />
              <canvas ref={canvasRef} className="hidden" />
              <div className="flex gap-4 mt-8">
                <button onClick={stopCamera} className="px-8 py-3 bg-slate-800 rounded-full font-bold text-white">Cancel</button>
                <button onClick={capturePhoto} className="px-8 py-3 bg-yellow-400 text-slate-950 font-black rounded-full shadow-[0_0_20px_rgba(250,204,21,0.5)]">CAPTURE</button>
              </div>
            </div>
          )}

          {/* Floating Tools Menu */}
          {showTools && (
            <div className="absolute bottom-full left-4 right-4 mb-4 grid grid-cols-2 gap-2 p-4 bg-slate-900/90 backdrop-blur-xl border border-white/10 rounded-[2.5rem] shadow-2xl animate-in slide-in-from-bottom-2">
              {tools.map((t, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => applyTool(t)}
                  className="text-left text-xs p-4 hover:bg-slate-800 rounded-2xl transition-colors border border-white/5 font-bold uppercase tracking-widest text-slate-400"
                >
                  {t.label}
                </button>
              ))}
            </div>
          )}

          <form onSubmit={handleSubmit} className="relative group max-w-full transition-all duration-75">
            {previewImage && (
              <div className="absolute bottom-full left-0 mb-6 p-3 bg-slate-900/90 backdrop-blur-md rounded-[2rem] border border-white/10 shadow-2xl animate-in fade-in slide-in-from-bottom-4">
                <div className="relative">
                  <img src={previewImage} alt="Preview" className="w-24 h-24 md:w-32 md:h-32 object-cover rounded-2xl border border-yellow-400/20" />
                  <button 
                    type="button"
                    onClick={() => setPreviewImage(null)}
                    className="absolute -top-3 -right-3 bg-red-500 text-white w-8 h-8 rounded-full flex items-center justify-center text-xs shadow-lg font-black"
                  >
                    ✕
                  </button>
                </div>
              </div>
            )}

            <div className={`flex flex-col gap-2 md:gap-3 bg-slate-900/80 backdrop-blur-3xl border p-3 md:p-4 rounded-[2rem] md:rounded-[2.5rem] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.9)] transition-all duration-500 overflow-hidden w-full ${isGenerating ? 'border-yellow-400/60 shadow-[0_0_40px_rgba(250,204,21,0.2)]' : 'border-white/10 focus-within:border-yellow-400/40'}`}>
              <div className="flex flex-wrap items-center justify-between px-2 gap-3 text-[9px] md:text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] md:tracking-[0.4em]">
                <div className="flex items-center gap-3 md:gap-6 overflow-x-auto no-scrollbar py-1">
                  <button 
                    type="button"
                    onClick={onToggleBatch}
                    className={`flex items-center gap-2 transition-colors whitespace-nowrap ${isBatchMode ? 'text-yellow-400' : 'hover:text-slate-300'}`}
                  >
                    <span className={`w-1.5 h-1.5 md:w-2 md:h-2 rounded-full ${isBatchMode ? 'bg-yellow-400 animate-pulse' : 'bg-slate-800'}`}></span>
                    Batch
                  </button>
                  <button 
                    type="button" 
                    onClick={() => setShowTools(!showTools)}
                    className={`hover:text-slate-300 whitespace-nowrap ${showTools ? 'text-yellow-400' : ''}`}
                  >
                    Toolkit
                  </button>
                  <div className="flex items-center gap-2 md:gap-3 border-l border-white/5 pl-3 md:pl-6">
                    {(['1:1', '16:9', '9:16'] as AspectRatio[]).map(ar => (
                      <button 
                        key={ar}
                        type="button"
                        onClick={() => onAspectRatioChange(ar)}
                        className={`transition-colors whitespace-nowrap ${aspectRatio === ar ? 'text-yellow-400' : 'hover:text-slate-300'}`}
                      >
                        {ar}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex gap-1 p-1 bg-slate-950/50 rounded-xl ml-auto shrink-0">
                  <button 
                    type="button"
                    onClick={() => onModelChange(AppModel.FLASH)}
                    className={`px-3 py-1 rounded-lg transition-all ${selectedModel === AppModel.FLASH ? 'bg-slate-800 text-yellow-400 shadow-inner' : 'hover:text-slate-300'}`}
                  >
                    Flash
                  </button>
                  <button 
                    type="button"
                    onClick={() => onModelChange(AppModel.PRO)}
                    className={`px-3 py-1 rounded-lg transition-all ${selectedModel === AppModel.PRO ? 'bg-slate-800 text-yellow-400 shadow-inner' : 'hover:text-slate-300'}`}
                  >
                    Pro
                  </button>
                </div>
              </div>

              {isGenerating && (
                <div className="px-2 animate-in fade-in slide-in-from-top-1">
                  <div className="flex justify-between mb-1 text-[7px] font-black text-yellow-400/60 uppercase tracking-[0.3em]">
                    <span>Neural Uplink</span>
                    <span>{Math.round(progress)}%</span>
                  </div>
                  <div className="h-0.5 w-full bg-slate-950 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-yellow-400 transition-all duration-300 ease-out shadow-[0_0_8px_rgba(250,204,21,0.4)]"
                      style={{ width: `${progress}%` }}
                    ></div>
                  </div>
                </div>
              )}

              <div className="relative flex items-center w-full">
                <div className="flex flex-col gap-2 mr-3 shrink-0">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="p-3 md:p-4 bg-slate-800/50 hover:bg-slate-700/50 rounded-2xl transition-all border border-white/5"
                    title="Upload Local File"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 md:h-6 md:w-6 text-yellow-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    onClick={startCamera}
                    className="p-3 md:p-4 bg-slate-800/50 hover:bg-slate-700/50 rounded-2xl transition-all border border-white/5"
                    title="Start Neural Optics (Camera)"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 md:h-6 md:w-6 text-yellow-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  </button>
                </div>
                <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden" />
                
                <div className="relative flex-1 group/input">
                  <textarea
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder={isBatchMode ? "Enter sequences..." : "Initialize neural visualization..."}
                    className="w-full bg-slate-950/30 border-none focus:ring-0 text-slate-100 placeholder-slate-700 p-3 md:p-4 pr-16 md:pr-20 rounded-[1rem] md:rounded-[1.5rem] h-16 md:h-20 resize-none font-medium leading-relaxed text-sm md:text-base scrollbar-hide"
                    disabled={isGenerating}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleSubmit(e);
                      }
                    }}
                  />

                  <button
                    type="submit"
                    disabled={isGenerating || (!prompt.trim() && !previewImage)}
                    className={`absolute bottom-3 right-3 md:bottom-4 md:right-4 h-12 w-12 md:h-14 md:w-14 transition-all duration-500 flex items-center justify-center ${
                      isGenerating 
                        ? 'bg-yellow-400 rounded-full scale-90 rotate-[360deg] shadow-[0_0_50px_rgba(250,204,21,0.8)]' 
                        : (!prompt.trim() && !previewImage)
                        ? 'bg-slate-800/50 text-slate-700 cursor-not-allowed border border-white/5 rounded-2xl md:rounded-3xl'
                        : 'bg-yellow-400 text-slate-950 hover:bg-yellow-300 shadow-[0_4px_20px_-5px_rgba(250,204,21,0.6)] active:scale-95 rounded-2xl md:rounded-3xl'
                    }`}
                  >
                    {isGenerating ? (
                      <div className="relative h-full w-full flex items-center justify-center">
                        <div className="absolute inset-0 border-[3px] md:border-[4px] border-slate-950/20 rounded-full"></div>
                        <div className="absolute inset-0 border-[3px] md:border-[4px] border-slate-950 border-t-transparent rounded-full animate-spin"></div>
                        <span className="text-[10px] font-black text-slate-950 animate-pulse">RUN</span>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center">
                         <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 md:h-6 md:w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M13 5l7 7-7 7" />
                        </svg>
                      </div>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
