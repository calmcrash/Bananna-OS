
import React, { useState } from 'react';
import { GeneratedImage, BatchItem, ExportFormat } from '../types';
import { SaveModal } from './SaveModal';
import { EditorModal } from './EditorModal';

interface ImageDisplayProps {
  images: GeneratedImage[];
  batchItems: BatchItem[];
  onDelete: (id: string) => void;
  onUpdateImage: (id: string, newUrl: string) => void;
  onSelectAsReference: (url: string) => void;
}

const GeminiLogo = ({ className = "w-4 h-4" }) => (
  <div className={`${className} bg-slate-950 rounded-full border border-yellow-400 flex items-center justify-center p-0.5 shadow-[0_0_8px_rgba(250,204,21,0.5)]`}>
    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full text-yellow-400">
      <path d="M12 3L14.5 9.5L21 12L14.5 14.5L12 21L9.5 14.5L3 12L9.5 9.5L12 3Z" fill="currentColor" />
    </svg>
  </div>
);

export const ImageDisplay: React.FC<ImageDisplayProps> = ({ 
  images, 
  batchItems, 
  onDelete,
  onUpdateImage,
  onSelectAsReference
}) => {
  const [exportTarget, setExportTarget] = useState<string | null>(null);
  const [editTarget, setEditTarget] = useState<GeneratedImage | null>(null);

  const handleConfirmExport = (format: ExportFormat) => {
    if (!exportTarget) return;
    const link = document.createElement('a');
    link.href = exportTarget;
    link.download = `bananna-${Date.now()}.${format}`;
    link.click();
    setExportTarget(null);
  };

  if (images.length === 0 && batchItems.length === 0) {
    return (
      <div className="mt-12 text-center py-24 bg-slate-900/10 rounded-[4rem] border border-white/5 animate-in fade-in duration-1000 relative overflow-hidden group">
        <div className="relative inline-block mb-8">
           <div className="text-8xl grayscale opacity-10 group-hover:grayscale-0 group-hover:opacity-40 transition-all duration-700">🍌</div>
           <div className="absolute -bottom-2 -right-2 transform group-hover:scale-125 transition-transform">
             <GeminiLogo className="w-8 h-8" />
           </div>
        </div>
        <h3 className="text-3xl font-black text-slate-500 italic tracking-tighter uppercase">Gallery Standby</h3>
        <p className="text-slate-600 max-w-xs mx-auto mt-4 text-[10px] font-bold uppercase tracking-[0.2em] leading-relaxed">
          Neural pathways primed. Select a creative spark or enter a command sequence.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-16 pb-12 w-full">
      {/* Batch Progress Section - Centered and Enlarged */}
      {batchItems.length > 0 && (
        <div className="max-w-5xl mx-auto space-y-6">
          <div className="flex items-center gap-4 px-4">
            <span className="w-1.5 h-1.5 rounded-full bg-yellow-400 animate-pulse"></span>
            <h4 className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-500">Active Batch Streams</h4>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-10 justify-center px-4">
            {batchItems.map(item => (
              <div key={item.id} className="relative aspect-square rounded-[3rem] bg-slate-900/40 border border-white/5 flex flex-col items-center justify-center p-8 text-center overflow-hidden group/batch hover:border-yellow-400/20 transition-all duration-500 shadow-2xl">
                {item.status === 'processing' ? (
                  <div className="flex flex-col items-center">
                    <div className="relative mb-8">
                       <div className="w-20 h-20 border-2 border-yellow-400/20 rounded-full border-t-yellow-400 animate-spin"></div>
                       <div className="absolute inset-0 flex items-center justify-center text-3xl opacity-20">🍌</div>
                    </div>
                    <p className="text-[11px] text-yellow-400 uppercase tracking-[0.5em] font-black animate-pulse">Synthesizing</p>
                    <p className="mt-4 text-[9px] text-slate-600 font-bold uppercase tracking-widest line-clamp-1 max-w-[200px]">{item.prompt}</p>
                  </div>
                ) : item.status === 'failed' ? (
                  <div className="text-center p-6">
                    <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center text-red-500 text-2xl mx-auto mb-4 border border-red-500/20">!</div>
                    <p className="text-[10px] text-red-500 uppercase font-black tracking-[0.3em]">Neural Link Severed</p>
                    <p className="mt-2 text-[8px] text-slate-500 font-bold uppercase">{item.error || 'Unknown Protocol Error'}</p>
                  </div>
                ) : (
                  <img src={item.resultUrl} className="w-full h-full object-cover rounded-[2.5rem] transition-transform duration-700 group-hover/batch:scale-105" />
                )}
                
                {item.status === 'completed' && (
                   <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 to-transparent opacity-0 group-hover/batch:opacity-100 transition-opacity p-10 flex flex-col justify-end">
                      <p className="text-[10px] font-bold text-white uppercase leading-relaxed line-clamp-2 italic mb-6">"{item.prompt}"</p>
                      <button 
                        onClick={() => item.resultUrl && setExportTarget(item.resultUrl)}
                        className="w-full py-4 bg-yellow-400 text-slate-950 rounded-2xl text-[10px] font-black uppercase tracking-widest"
                      >
                        Extract Data
                      </button>
                   </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Main Gallery Grid - Full Bleed on Mobile, Centered on Desktop */}
      <div className="relative">
        <div className="flex md:grid md:grid-cols-3 gap-6 md:gap-10 overflow-x-auto md:overflow-visible pb-10 md:pb-0 snap-x snap-mandatory no-scrollbar px-[7.5vw] md:px-0 md:max-w-5xl md:mx-auto">
          {images.map((image) => (
            <div 
              key={image.id} 
              className="group relative bg-slate-900 rounded-[3rem] overflow-hidden border border-white/5 hover:border-yellow-400/30 transition-all duration-700 hover:shadow-[0_40px_100px_-20px_rgba(0,0,0,0.8)] shrink-0 w-[85vw] md:w-auto snap-center"
            >
            <div className={`relative overflow-hidden bg-slate-950 ${
              image.aspectRatio === '16:9' ? 'aspect-video' : 
              image.aspectRatio === '9:16' ? 'aspect-[9/16]' : 'aspect-square'
            }`}>
              <img 
                src={image.url} 
                alt={image.prompt}
                className="w-full h-full object-cover transition-transform duration-[2s] group-hover:scale-110"
                loading="lazy"
              />
              
              {/* Pro Hover UI */}
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-500 p-10 flex flex-col justify-end gap-6 translate-y-10 group-hover:translate-y-0">
                <div className="space-y-3">
                   <div className="flex gap-2">
                     <span className="px-3 py-1 bg-yellow-400 text-slate-950 text-[10px] font-black uppercase rounded-lg">PRO ENGINE</span>
                     <span className="px-3 py-1 bg-slate-800 text-slate-300 text-[10px] font-black uppercase rounded-lg">{image.aspectRatio}</span>
                   </div>
                   <p className="text-sm text-white font-medium leading-relaxed line-clamp-4 italic">"{image.prompt}"</p>
                </div>
                
                <div className="flex gap-3">
                  <button 
                    onClick={() => setEditTarget(image)}
                    className="flex-1 py-4 bg-white/10 hover:bg-white/20 backdrop-blur-xl text-white rounded-2xl text-[10px] font-black transition-all border border-white/5 uppercase tracking-[0.2em]"
                  >
                    Calibrate
                  </button>
                  <button 
                    onClick={() => setExportTarget(image.url)}
                    className="flex-1 py-4 bg-yellow-400 hover:bg-yellow-300 text-slate-950 rounded-2xl text-[10px] font-black transition-all shadow-2xl uppercase tracking-[0.2em]"
                  >
                    Download
                  </button>
                </div>
              </div>

              {/* Quick Actions */}
              <button 
                onClick={() => onDelete(image.id)}
                className="absolute top-8 right-8 p-3 bg-slate-950/40 hover:bg-red-500/80 backdrop-blur-xl text-white rounded-full opacity-0 group-hover:opacity-100 transition-all border border-white/5 z-20"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Massive Spacer for Scrolling above fixed input */}
      <div className="h-[40rem] md:h-[32rem]"></div>

      {exportTarget && (
        <SaveModal 
          imageUrl={exportTarget} 
          onClose={() => setExportTarget(null)} 
          onConfirm={handleConfirmExport} 
        />
      )}

      {editTarget && (
        <EditorModal 
          image={editTarget}
          onClose={() => setEditTarget(null)}
          onSave={(newUrl) => {
            onUpdateImage(editTarget.id, newUrl);
            setEditTarget(null);
          }}
        />
      )}
    </div>
  );
};
