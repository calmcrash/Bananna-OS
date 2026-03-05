
import React from 'react';

interface LayoutProps {
  children: React.ReactNode;
}

const GeminiLogo = ({ className = "w-4 h-4" }) => (
  <div className={`${className} bg-slate-950 rounded-full border border-yellow-400 flex items-center justify-center p-0.5 shadow-[0_0_8px_rgba(250,204,21,0.5)]`}>
    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full text-yellow-400">
      <path d="M12 3L14.5 9.5L21 12L14.5 14.5L12 21L9.5 14.5L3 12L9.5 9.5L12 3Z" fill="currentColor" />
    </svg>
  </div>
);

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen flex flex-col bg-slate-950/40 text-slate-100 relative">
      {/* Animated Robotic Circuit Background */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" className="opacity-30">
          <g fill="none" stroke="#334155" strokeWidth="1">
            <path d="M0 200 L 200 200 L 250 250 L 500 250" className="circuit-line" />
            <path d="M800 0 L 800 300 L 850 350 L 1200 350" className="circuit-line" style={{ animationDelay: '-2s' }} />
            <path d="M400 1000 L 400 800 L 450 750 L 800 750" className="circuit-line" style={{ animationDelay: '-4s' }} />
            <circle cx="200" cy="200" r="2" className="circuit-node" />
            <circle cx="500" cy="250" r="2" className="circuit-node" style={{ animationDelay: '1.5s' }} />
            <circle cx="800" cy="300" r="2" className="circuit-node" style={{ animationDelay: '2.5s' }} />
            <circle cx="450" cy="750" r="2" className="circuit-node" style={{ animationDelay: '0.8s' }} />
          </g>
        </svg>
      </div>

      <header className="sticky top-0 z-50 px-6 py-4 bg-transparent backdrop-blur-sm">
        <div className="max-w-6xl mx-auto flex items-center justify-start gap-4">
          <div className="relative cursor-pointer flex items-center justify-center group">
            <span className="text-5xl drop-shadow-[0_0_15px_rgba(250,204,21,0.4)] transition-transform group-hover:scale-110">🍌</span>
            <div className="absolute -bottom-1 -right-1">
              <GeminiLogo className="w-5 h-5" />
            </div>
          </div>
          <h1 className="text-4xl font-black tracking-tighter uppercase italic select-none">
            BANANNA <span className="text-yellow-400">OS</span>
          </h1>
        </div>
      </header>

      <main className="flex-1 max-w-6xl mx-auto w-full p-4 md:p-8 pb-[16rem] z-10 min-h-[140vh]">
        {children}
      </main>

      <footer className="py-8 text-center text-slate-700 z-10">
        <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="text-left">
             <p className="text-[10px] font-black uppercase tracking-[0.4em]">Bananna OS v4.0.0</p>
             <p className="text-[8px] font-bold uppercase tracking-[0.2em] opacity-40">Robotic Intelligence Matrix</p>
          </div>
          <p className="text-[10px] font-bold uppercase tracking-widest opacity-30">&copy; 2025 BANANNA PROTOCOL</p>
        </div>
      </footer>
    </div>
  );
};
