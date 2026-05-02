import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Scene } from './components/Scene';
import { generateDeck } from './utils/textureGenerator';
import { Ghost, RotateCcw, Play, Layers } from 'lucide-react';
import gsap from 'gsap';

// Optimize animation ticker
gsap.ticker.fps(120);

export default function App() {
  const [deck, setDeck] = useState(() => generateDeck());
  const [dealtCount, setDealtCount] = useState(0);
  const [isDealing, setIsDealing] = useState(false);

  // We only want a hand of 5 cards MAX for a good fan, or let them deal all 52.
  // Dealing all 52 into a fan might get crowded, but it's fine.
  
  const dealOne = useCallback(() => {
    if (dealtCount < deck.length && !isDealing) {
      setDealtCount(prev => prev + 1);
    }
  }, [dealtCount, deck.length, isDealing]);

  const dealFive = useCallback(() => {
    if (isDealing) return;
    const toDeal = Math.min(5, deck.length - dealtCount);
    if (toDeal <= 0) return;

    setIsDealing(true);
    let count = 0;
    const interval = setInterval(() => {
      setDealtCount(prev => prev + 1);
      count++;
      if (count >= toDeal) {
        clearInterval(interval);
        setIsDealing(false);
      }
    }, 300); // 300ms between each card deal
  }, [dealtCount, deck.length, isDealing]);

  const dealAll = useCallback(() => {
    if (isDealing) return;
    const toDeal = deck.length - dealtCount;
    if (toDeal <= 0) return;

    setIsDealing(true);
    let count = 0;
    const interval = setInterval(() => {
      setDealtCount(prev => prev + 1);
      count++;
      if (count >= toDeal) {
        clearInterval(interval);
        setIsDealing(false);
      }
    }, 80); // faster deal for all cards
  }, [dealtCount, deck.length, isDealing]);

  const resetDeck = useCallback(() => {
    if (isDealing) return;
    setIsDealing(true);
    
    // We can stagger the return or just return them all at once
    setDealtCount(0);
    
    setTimeout(() => {
      setDeck(generateDeck());
      setIsDealing(false);
    }, 600); // wait for return animation
  }, [isDealing]);

  return (
    <div className="w-full h-screen bg-neutral-950 text-white font-sans overflow-hidden">
      <Scene cards={deck} dealtCount={dealtCount} />
      
      {/* UI Overlay */}
      <div className="absolute top-0 left-0 w-full p-4 sm:p-6 flex flex-col sm:flex-row justify-between items-start pointer-events-none z-10 gap-4 sm:gap-0">
        <div className="pointer-events-auto w-full sm:w-auto text-center sm:text-left">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-fuchsia-400">
            Quantum Deal
          </h1>
          <p className="text-neutral-400 text-sm mt-1">
            {dealtCount} / {deck.length} dealt
          </p>
        </div>
        
        <div className="flex flex-row flex-wrap sm:flex-col justify-center sm:justify-end gap-2 sm:gap-3 pointer-events-auto w-full sm:w-auto">
          <button 
            onClick={dealOne}
            disabled={isDealing || dealtCount >= deck.length}
            className="flex items-center justify-center gap-2 px-4 sm:px-6 py-2 sm:py-3 text-sm sm:text-base bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl font-medium transition-all shadow-lg shadow-indigo-900/20 flex-1 sm:flex-none"
          >
            <Play size={18} /> <span className="hidden sm:inline">Deal </span>One
          </button>
          
          <button 
            onClick={dealFive}
            disabled={isDealing || dealtCount >= deck.length - 4}
            className="flex items-center justify-center gap-2 px-4 sm:px-6 py-2 sm:py-3 text-sm sm:text-base bg-neutral-800 hover:bg-neutral-700 disabled:opacity-50 disabled:cursor-not-allowed border border-neutral-700 rounded-xl font-medium transition-all flex-1 sm:flex-none"
          >
            <Ghost size={18} /> <span className="hidden sm:inline">Deal </span>Five
          </button>
          
          <button 
            onClick={dealAll}
            disabled={isDealing || dealtCount >= deck.length}
            className="flex items-center justify-center gap-2 px-4 sm:px-6 py-2 sm:py-3 text-sm sm:text-base bg-neutral-800 hover:bg-neutral-700 disabled:opacity-50 disabled:cursor-not-allowed border border-neutral-700 rounded-xl font-medium transition-all flex-1 sm:flex-none"
          >
            <Layers size={18} /> <span className="hidden sm:inline">Deal </span>All
          </button>
          
          <button 
            onClick={resetDeck}
            disabled={isDealing || dealtCount === 0}
            className="flex items-center justify-center gap-2 px-4 sm:px-6 py-2 sm:py-3 text-sm sm:text-base bg-neutral-800 hover:bg-neutral-700 disabled:opacity-50 disabled:cursor-not-allowed border border-neutral-700 rounded-xl font-medium transition-all sm:mt-4 w-full sm:w-auto"
          >
            <RotateCcw size={18} /> Reshuffle
          </button>
        </div>
      </div>
      
      {/* Bottom hint */}
      <div className="absolute bottom-6 left-0 w-full text-center pointer-events-none z-10">
        <p className="text-neutral-500 text-sm font-medium">Drag to rotate camera • Hover cards to inspect</p>
      </div>
    </div>
  );
}
