
import React, { useRef, useEffect, useState } from 'react';

const SUGGESTIONS = [
  "A cyberpunk detective standing in a rainy neon alley",
  "A robotic banana with glowing circuit board inside half peeled",
  "A majestic phoenix rising from volcanic ash",
  "Oil painting of a calm harbor at sunset in Venice",
  "Steampunk mechanical clocktower with floating gears",
  "Cute baby dragon sitting on a pile of golden coins",
  "Hyper-realistic futuristic spacesuit reflecting Earth",
  "A surreal desert where dunes are made of blue glass",
  "Abstract sculpture representing time melting",
  "Forest spirit hidden among moss-covered ancient trees",
  "Synthwave car driving into a digital sun horizon",
  "Japanese temple in the clouds with floating koi fish",
  "Macro shot of a robotic bee pollinating a metal flower",
  "Post-apocalyptic library reclaimed by nature",
  "Whimsical cat chef making pancakes in a tiny kitchen",
  "Stained glass window depicting a cosmic supernova",
  "Victorian ghost haunting a futuristic mansion",
  "Emerald city built inside a giant cave crystal",
  "Cybernetic polar bear in a technological arctic",
  "Meditation room with gravity-defying waterfalls",
  "Ancient scroll coming to life with ink monsters",
  "Cyberpunk ramen shop under a massive holographic moon",
  "A lighthouse at the end of the universe",
  "Baroque style portrait of a robotic aristocrat",
  "Lush jungle inside a glass biodome on Mars",
  "Samurai fighting a dragon in a field of cherry blossoms",
  "Golden hour on a beach with purple sand and black waves",
  "Minimalist sketch of a lone traveler in a vast white void",
  "Gothic cathedral made of obsidian and diamonds",
  "Steampunk submarine exploring bioluminescent ruins",
  "An owl wearing a wizard hat reading a galaxy book",
  "Retro-futuristic diner on an asteroid belt",
  "A city built on the back of a giant walking turtle",
  "Neon jellyfish floating in a dark redwood forest",
  "Viking longship sailing through a portal of stars",
  "Art deco poster for a journey to the center of the earth",
  "A robot holding a single real flower in a scrapyard",
  "A knight with armor made of stained glass",
  "Floating islands connected by rainbow bridges",
  "Cyberpunk geisha with circuitry face paint",
  "Cave paintings that glow in the dark with magic symbols",
  "A teapot that contains an entire miniature sea",
  "Surreal clock with numbers falling off into sand",
  "Ice palace lit by the aurora borealis",
  "Steam-powered mechanical hummingbird",
  "A peaceful village inside a giant hollowed tree",
  "Ancient ruins of a city made of giant books",
  "Solarpunk skyline with vertical gardens and airships",
  "A phoenix made of blue lightning",
  "Cyberpunk marketplace with glowing fruit stalls",
  "Deep sea city with transparent bubble domes",
  "A bridge made of solidified light crossing a nebula",
  "A portrait of a queen whose hair is a galaxy",
  "Vintage travel poster for 'The Moon Colony'",
  "Fantasy tavern where mythical creatures gather",
  "Origami birds flying out of a paper forest",
  "A desert oasis with silver trees and liquid gold water",
  "Modern minimalist house built on a jagged cliffside",
  "A forest where the leaves are made of butterfly wings",
  "Cyberpunk sniper on a rooftop overlooking Neo-Tokyo",
  "A clockwork heart beating inside a glass jar",
  "Underwater shipwreck being explored by divers",
  "A dragon made of storm clouds and lightning",
  "A library where the books fly like birds",
  "Space station orbiting a black hole",
  "A futuristic garden with glowing bioluminescent plants",
  "An ancient temple guarded by a stone giant",
  "A character design for a space-age pirate",
  "A surreal portrait of a person with a TV for a head",
  "A city built inside a giant crater on a distant moon",
  "A whimsical treehouse with many colorful lanterns",
  "A futuristic subway station in a massive mega-city",
  "An artist painting a landscape that comes to life",
  "A robot cat playing with a holographic ball of yarn",
  "A mystical forest with glowing mushrooms and fairies",
  "A sleek futuristic motorcycle zooming through a tunnel",
  "A steampunk dirigible flying over a Victorian city",
  "A cosmic nebula that looks like a giant eye",
  "A fantasy castle on a floating mountain",
  "A robotic gardener tending to a patch of digital roses",
  "A character design for a cybernetic ninja",
  "A surreal landscape with giant mushrooms and floating eyes",
  "A futuristic spaceship landing on a colorful planet",
  "An ancient dragon sleeping in a hoard of treasure",
  "A cyberpunk city street at night with neon signs",
  "A whimsical character design for a forest guardian",
  "A futuristic space station with a view of the Earth",
  "An ancient library with dusty books and candlelight",
  "A cybernetic eagle soaring through a digital sky",
  "A surreal landscape with a giant clock in the desert",
  "A futuristic car driving on a glowing highway",
  "An ancient temple hidden in a lush jungle",
  "A character design for a space-age soldier",
  "A surreal portrait of a person with flowers for hair",
  "A city built on a giant floating lily pad",
  "A futuristic garden with robotic birds and plants",
  "An ancient dragon breathing fire over a mountain range",
  "A cyberpunk city skyline at night with flying cars",
  "A whimsical character design for a space-age explorer",
  "A futuristic space station with a view of a nebula",
  "An ancient library with a secret door to another world"
];

export const PromptSuggestions: React.FC<{ onSelect: (s: string) => void }> = ({ onSelect }) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    const savedScroll = localStorage.getItem('bananna_suggestions_scroll');
    if (savedScroll && scrollRef.current) {
      scrollRef.current.scrollLeft = parseInt(savedScroll, 10);
    }

    let animationId: number;
    const scrollSpeed = 0.8; // Average reading speed sync

    const animate = () => {
      if (!isPaused && scrollRef.current) {
        scrollRef.current.scrollLeft += scrollSpeed;
        
        // Loop back if we hit the end
        if (scrollRef.current.scrollLeft >= scrollRef.current.scrollWidth - scrollRef.current.clientWidth) {
          scrollRef.current.scrollLeft = 0;
        }
        
        localStorage.setItem('bananna_suggestions_scroll', scrollRef.current.scrollLeft.toString());
      }
      animationId = requestAnimationFrame(animate);
    };

    animationId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationId);
  }, [isPaused]);

  return (
    <div className="flex flex-col gap-2 my-2 animate-in fade-in duration-1000">
      <div className="flex items-center justify-between px-2">
        <span className="text-[10px] font-black text-slate-600 uppercase tracking-[0.4em]">Creative Flux Engine</span>
        <div className="flex gap-1.5 items-center">
          <div className={`w-1.5 h-1.5 rounded-full ${isPaused ? 'bg-red-500' : 'bg-yellow-400 animate-pulse'}`}></div>
          <span className="text-[8px] font-bold text-slate-700 uppercase">{isPaused ? 'Paused' : 'Streaming'}</span>
        </div>
      </div>
      <div 
        ref={scrollRef}
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onTouchStart={() => setIsPaused(true)}
        onTouchEnd={() => setIsPaused(false)}
        className="flex gap-3 overflow-x-auto pb-2 no-scrollbar scroll-smooth"
      >
        {SUGGESTIONS.map((s, i) => (
          <button
            key={i}
            onClick={() => onSelect(s)}
            className="shrink-0 px-6 py-2 bg-slate-900/50 backdrop-blur-md border border-white/5 hover:border-yellow-400/50 hover:bg-slate-800 rounded-2xl text-[11px] font-bold text-slate-400 hover:text-white transition-all whitespace-nowrap shadow-2xl active:scale-95"
          >
            {s}
          </button>
        ))}
        {/* Duplicate first few items for smoother infinite feel */}
        {SUGGESTIONS.slice(0, 10).map((s, i) => (
          <button
            key={`dup-${i}`}
            onClick={() => onSelect(s)}
            className="shrink-0 px-6 py-2 bg-slate-900/50 backdrop-blur-md border border-white/5 hover:border-yellow-400/50 hover:bg-slate-800 rounded-2xl text-[11px] font-bold text-slate-400 hover:text-white transition-all whitespace-nowrap shadow-2xl opacity-50"
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  );
};
