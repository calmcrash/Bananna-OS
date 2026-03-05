
import React, { useState, useCallback, useEffect } from 'react';
import { Layout } from './components/Layout';
import { PromptInput } from './components/PromptInput';
import { ImageDisplay } from './components/ImageDisplay';
import { AppState, AppModel, GeneratedImage, BatchItem, AspectRatio, ImageSize } from './types';
import { GeminiService } from './services/gemini';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>({
    images: [],
    historyIndex: -1,
    isGenerating: false,
    error: null,
    selectedModel: AppModel.FLASH,
    batchItems: [],
    isBatchMode: false,
    aspectRatio: '1:1'
  });
  
  const [hasApiKey, setHasApiKey] = useState<boolean>(true);

  // Load from local storage on mount
  useEffect(() => {
    const checkInitialKey = async () => {
      // @ts-ignore
      if (window.aistudio) {
        // @ts-ignore
        const selected = await window.aistudio.hasSelectedApiKey();
        setHasApiKey(selected);
      }
    };
    checkInitialKey();

    const saved = localStorage.getItem('bananna_os_workspace');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.length > 0) {
          setState(prev => ({ 
            ...prev, 
            images: parsed.slice(0, 50), 
            historyIndex: Math.min(parsed.length - 1, 49)
          }));
        } else {
          // Add initial steampunk image if empty
          const initialImage: GeneratedImage = {
            id: 'initial-banana-computer',
            url: 'https://picsum.photos/seed/cyber-banana-v3/1024/1024',
            prompt: 'A high-tech banana with a powerful computer and glowing microchips inside, half-peeled to reveal intricate circuitry and hardware, futuristic laboratory setting, cinematic lighting',
            timestamp: Date.now(),
            model: AppModel.FLASH,
            type: 'generation',
            aspectRatio: '1:1'
          };
          setState(prev => ({
            ...prev,
            images: [initialImage],
            historyIndex: 0
          }));
        }
      } catch (e) {
        console.error("Failed to load workspace", e);
      }
    } else {
      // First time load - add initial steampunk image
      const initialImage: GeneratedImage = {
        id: 'initial-banana-computer',
        url: 'https://picsum.photos/seed/cyber-banana-v3/1024/1024',
        prompt: 'A high-tech banana with a powerful computer and glowing microchips inside, half-peeled to reveal intricate circuitry and hardware, futuristic laboratory setting, cinematic lighting',
        timestamp: Date.now(),
        model: AppModel.FLASH,
        type: 'generation',
        aspectRatio: '1:1'
      };
      setState(prev => ({
        ...prev,
        images: [initialImage],
        historyIndex: 0
      }));
    }
  }, []);

  // Save on changes
  useEffect(() => {
    localStorage.setItem('bananna_os_workspace', JSON.stringify(state.images));
  }, [state.images]);

  const handleOpenKeySelector = async () => {
    // @ts-ignore
    if (window.aistudio) {
      // @ts-ignore
      await window.aistudio.openSelectKey();
      setHasApiKey(true);
    }
  };

  const undo = () => {
    if (state.historyIndex > -1) {
      setState(prev => ({ ...prev, historyIndex: prev.historyIndex - 1 }));
    }
  };

  const redo = () => {
    if (state.historyIndex < state.images.length - 1) {
      setState(prev => ({ ...prev, historyIndex: prev.historyIndex + 1 }));
    }
  };

  const deleteImage = (id: string) => {
    setState(prev => {
      const newImages = prev.images.filter(img => img.id !== id);
      return {
        ...prev,
        images: newImages,
        historyIndex: newImages.length - 1
      };
    });
  };

  const updateImage = (id: string, newUrl: string) => {
    setState(prev => ({
      ...prev,
      images: prev.images.map(img => img.id === id ? { ...img, url: newUrl } : img)
    }));
  };

  const handleGenerate = useCallback(async (prompt: string, imageRef?: { data: string; mimeType: string }) => {
    if (state.isGenerating) return;

    // Single Generation
    setState(prev => ({ ...prev, isGenerating: true, error: null }));

    try {
      if (state.selectedModel === AppModel.PRO) {
        // @ts-ignore
        if (window.aistudio && !(await window.aistudio.hasSelectedApiKey())) {
           // @ts-ignore
          await window.aistudio.openSelectKey();
        }
      }

      let imageUrl: string;
      if (imageRef) {
        imageUrl = await GeminiService.editImage(prompt, imageRef.data, imageRef.mimeType, state.selectedModel, state.aspectRatio);
      } else {
        imageUrl = await GeminiService.generateImage(prompt, state.selectedModel, state.aspectRatio);
      }

      const newImage: GeneratedImage = {
        id: Math.random().toString(36).substring(7),
        url: imageUrl,
        prompt: prompt,
        timestamp: Date.now(),
        model: state.selectedModel,
        type: imageRef ? 'edit' : 'generation',
        aspectRatio: state.aspectRatio
      };

      setState(prev => {
        let updatedImages = [newImage, ...prev.images];
        
        // Enforce 50-image FIFO limit with confirmation
        if (updatedImages.length > 50) {
          const confirmDelete = window.confirm("Neural storage at capacity (50/50). Delete oldest entry to proceed?");
          if (!confirmDelete) {
            return { ...prev, isGenerating: false };
          }
          updatedImages = updatedImages.slice(0, 50);
        }

        return {
          ...prev,
          images: updatedImages,
          historyIndex: updatedImages.length - 1,
          isGenerating: false
        };
      });
    } catch (err: any) {
      if (err.message?.includes("Requested entity was not found")) setHasApiKey(false);
      setState(prev => ({
        ...prev,
        isGenerating: false,
        error: err.message || "Neural flux interrupted."
      }));
    }
  }, [state.isGenerating, state.selectedModel, state.isBatchMode, state.aspectRatio]);

  if (!hasApiKey) {
    return (
      <Layout>
        <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-12 bg-slate-900/40 rounded-[5rem] border border-white/5 animate-in zoom-in-95 duration-700 shadow-[0_0_100px_rgba(0,0,0,0.5)]">
          <div className="relative w-40 h-40 mb-12">
             <div className="absolute inset-0 bg-yellow-400/20 rounded-full animate-pulse"></div>
             <div className="absolute inset-0 flex items-center justify-center text-7xl select-none">🍌</div>
             <div className="absolute -top-2 -right-2 bg-slate-950 p-3 rounded-full border border-yellow-400 shadow-[0_0_20px_rgba(250,204,21,0.5)]">
               <span className="text-2xl">🔑</span>
             </div>
          </div>
          <h2 className="text-5xl font-black mb-6 tracking-tighter italic text-white">PROTOCOL LOCKED</h2>
          <p className="text-slate-500 mb-12 max-w-sm leading-relaxed font-bold uppercase text-[10px] tracking-[0.3em]">
            Bananna OS integration requires a valid neural uplink. Please connect your Gemini API key to initiate generation.
          </p>
          <button onClick={handleOpenKeySelector} className="px-16 py-7 bg-yellow-400 text-slate-950 font-black rounded-[2.5rem] hover:bg-yellow-300 transition-all shadow-[0_20px_50px_-15px_rgba(250,204,21,0.5)] active:scale-95 uppercase tracking-widest text-xs">
            Authenticate Protocol
          </button>
          <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noopener noreferrer" className="mt-10 text-[10px] text-slate-700 font-bold uppercase hover:text-yellow-400 transition-colors tracking-widest">GCP Console / Billing</a>
        </div>
      </Layout>
    );
  }

  const currentImages = state.images.slice(state.images.length - 1 - state.historyIndex);

  return (
    <Layout>
      <div className="flex flex-col gap-12 animate-in fade-in duration-1000">
        <section className="mt-16 flex flex-col md:flex-row md:items-end justify-between gap-8">
          <div className="max-w-2xl">
            <h2 className="text-7xl sm:text-9xl font-black mb-6 tracking-tighter leading-none italic select-none text-white">
              BANANNA <span className="text-yellow-400">LABS</span>
            </h2>
            <div className="flex items-center gap-4 text-slate-600 text-[11px] font-black uppercase tracking-[0.5em]">
              <span className="w-3 h-3 rounded-full bg-yellow-400 shadow-[0_0_20px_rgba(250,204,21,0.8)] animate-pulse"></span>
              Neural Network Active
            </div>
          </div>
          
          <div className="flex gap-4">
            <button 
              onClick={undo} 
              disabled={state.historyIndex < 0}
              className="p-5 bg-slate-900/60 backdrop-blur-xl border border-white/5 rounded-[2rem] text-slate-500 hover:text-white disabled:opacity-5 transition-all hover:border-yellow-400/30 shadow-2xl active:scale-90"
              title="Reverse Chronological Flux"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
              </svg>
            </button>
            <button 
              onClick={redo} 
              disabled={state.historyIndex >= state.images.length - 1}
              className="p-5 bg-slate-900/60 backdrop-blur-xl border border-white/5 rounded-[2rem] text-slate-500 hover:text-white disabled:opacity-5 transition-all hover:border-yellow-400/30 shadow-2xl active:scale-90"
              title="Forward Chronological Flux"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 10h-10a8 8 0 00-8 8v2m18-10l-6 6m6-6l-6-6" />
              </svg>
            </button>
          </div>
        </section>

        {state.error && (
          <div className="bg-red-500/10 border border-red-500/30 p-8 rounded-[3rem] text-red-400 text-[11px] font-black uppercase tracking-[0.2em] flex items-center gap-6 animate-in slide-in-from-top-6 backdrop-blur-md">
            <div className="w-14 h-14 bg-red-500/20 rounded-full flex items-center justify-center shrink-0 border border-red-500/20">!</div>
            <p className="leading-relaxed">{state.error}</p>
          </div>
        )}

        <ImageDisplay 
          images={currentImages} 
          batchItems={state.batchItems} 
          onDelete={deleteImage}
          onUpdateImage={updateImage}
          onSelectAsReference={(url) => {}}
        />
        
        <PromptInput 
          onGenerate={handleGenerate} 
          isGenerating={state.isGenerating} 
          selectedModel={state.selectedModel}
          onModelChange={(m) => setState(prev => ({ ...prev, selectedModel: m }))}
          isBatchMode={state.isBatchMode}
          onToggleBatch={() => setState(prev => ({ ...prev, isBatchMode: !prev.isBatchMode }))}
          aspectRatio={state.aspectRatio}
          onAspectRatioChange={(ar) => setState(prev => ({ ...prev, aspectRatio: ar }))}
        />
      </div>
    </Layout>
  );
};

export default App;
