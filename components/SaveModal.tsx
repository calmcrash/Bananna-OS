
import React, { useState } from 'react';
import { ExportFormat } from '../types';

interface SaveModalProps {
  imageUrl: string;
  onClose: () => void;
  onConfirm: (format: ExportFormat) => void;
}

export const SaveModal: React.FC<SaveModalProps> = ({ imageUrl, onClose, onConfirm }) => {
  const [format, setFormat] = useState<ExportFormat>('png');

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 backdrop-blur-md bg-slate-950/60">
      <div className="bg-slate-900 border border-slate-700 w-full max-w-sm rounded-3xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200">
        <div className="p-6">
          <h3 className="text-xl font-bold mb-4">Export Banana</h3>
          <div className="aspect-square w-32 mx-auto rounded-xl overflow-hidden mb-6 border border-slate-700">
            <img src={imageUrl} alt="Export preview" className="w-full h-full object-cover" />
          </div>
          
          <div className="space-y-4">
            <div>
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-2">Select Format</label>
              <div className="grid grid-cols-2 gap-2">
                <button 
                  onClick={() => setFormat('png')}
                  className={`py-3 rounded-xl border-2 transition-all ${format === 'png' ? 'border-blue-500 bg-blue-500/10 text-blue-500' : 'border-slate-800 hover:border-slate-700'}`}
                >
                  PNG
                </button>
                <button 
                  onClick={() => setFormat('jpeg')}
                  className={`py-3 rounded-xl border-2 transition-all ${format === 'jpeg' ? 'border-blue-500 bg-blue-500/10 text-blue-500' : 'border-slate-800 hover:border-slate-700'}`}
                >
                  JPG
                </button>
              </div>
            </div>
          </div>
        </div>
        
        <div className="flex border-t border-slate-800 p-2 gap-2">
          <button onClick={onClose} className="flex-1 py-3 text-slate-400 hover:text-white transition-colors">Cancel</button>
          <button 
            onClick={() => onConfirm(format)}
            className="flex-[2] py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-500 transition-colors"
          >
            Download
          </button>
        </div>
      </div>
    </div>
  );
};
