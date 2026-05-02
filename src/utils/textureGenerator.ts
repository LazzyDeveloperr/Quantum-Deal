import * as THREE from 'three';

const SUIT_SYMBOLS: Record<string, string> = {
  hearts: '♥',
  diamonds: '♦',
  clubs: '♣',
  spades: '♠',
};

const SUIT_COLORS: Record<string, string> = {
  hearts: '#ef4444',
  diamonds: '#ef4444',
  clubs: '#1f2937',
  spades: '#1f2937',
};

// Caching textures to avoid memory leaks
const textureCache = new Map<string, THREE.CanvasTexture>();

export function generateCardTexture(suit: string, value: string, isBack: boolean = false): THREE.CanvasTexture {
  const cacheKey = isBack ? 'back' : `${suit}-${value}`;
  if (textureCache.has(cacheKey)) {
    return textureCache.get(cacheKey)!;
  }

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 716; // Standard card ratio ~ 1:1.4
  const ctx = canvas.getContext('2d')!;

  // Fill background
  ctx.fillStyle = '#ffffff';
  
  if (isBack) {
    ctx.fillStyle = '#1e1b4b'; // Deep indigo background
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Add pattern
    ctx.strokeStyle = '#4338ca';
    ctx.lineWidth = 4;
    
    // Draw some repeating pattern
    const cellSize = 40;
    for (let x = 0; x <= canvas.width; x += cellSize) {
      for (let y = 0; y <= canvas.height; y += cellSize) {
        ctx.strokeRect(x, y, cellSize, cellSize);
        ctx.beginPath();
        ctx.arc(x + cellSize/2, y + cellSize/2, 10, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    
    // Inner border
    ctx.strokeStyle = 'white';
    ctx.lineWidth = 12;
    ctx.strokeRect(20, 20, canvas.width - 40, canvas.height - 40);
    
    // Center logo
    ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.font = 'bold 200px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('♤', canvas.width / 2, canvas.height / 2);
    
  } else {
    // Front of card
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    const color = SUIT_COLORS[suit];
    const symbol = SUIT_SYMBOLS[suit];
    
    // Inner border
    ctx.strokeStyle = '#e5e7eb'; // light gray
    ctx.lineWidth = 4;
    ctx.strokeRect(30, 30, canvas.width - 60, canvas.height - 60);

    // Corner texts
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    
    // Top Left
    ctx.font = 'bold 64px Arial';
    ctx.textBaseline = 'top';
    ctx.fillText(value, 80, 50);
    ctx.font = '64px Arial';
    ctx.fillText(symbol, 80, 110);
    
    // Bottom Right (rotated)
    ctx.save();
    ctx.translate(canvas.width - 80, canvas.height - 50);
    ctx.rotate(Math.PI);
    ctx.font = 'bold 64px Arial';
    ctx.textBaseline = 'top';
    ctx.fillText(value, 0, 0);
    ctx.font = '64px Arial';
    ctx.fillText(symbol, 0, 60);
    ctx.restore();

    // Center symbol(s)
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (['A', 'J', 'Q', 'K'].includes(value)) {
      ctx.font = '220px Arial';
      ctx.fillText(symbol, canvas.width / 2, canvas.height / 2);
      
      // If face card, maybe add some extra text
      if (value !== 'A') {
        ctx.font = 'bold 80px Arial';
        ctx.fillStyle = '#f59e0b'; // amber
        ctx.fillText(value, canvas.width / 2, canvas.height / 2 - 200);
        ctx.fillText(value, canvas.width / 2, canvas.height / 2 + 200);
      }
    } else {
      ctx.font = '160px Arial';
      // simplified representation of pip placement
      ctx.fillText(symbol, canvas.width / 2, canvas.height / 2);
      const intVal = parseInt(value, 10);
      if (intVal > 3) {
        ctx.fillText(symbol, canvas.width / 2, canvas.height / 2 - 180);
        ctx.fillText(symbol, canvas.width / 2, canvas.height / 2 + 180);
      }
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 16;
  
  textureCache.set(cacheKey, texture);
  return texture;
}

export function generateDeck(): Array<{ id: string; suit: string; value: string }> {
  const suits = ['hearts', 'diamonds', 'clubs', 'spades'];
  const values = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
  const deck = [];
  
  for (const suit of suits) {
    for (const value of values) {
      deck.push({ id: `${suit}-${value}`, suit, value });
    }
  }
  
  // Shuffle
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  
  return deck;
}
