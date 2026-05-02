import React, { useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { Environment, ContactShadows, PresentationControls } from '@react-three/drei';
import { Card } from './Card';

interface CardData {
  id: string;
  suit: string;
  value: string;
}

interface SceneProps {
  cards: CardData[];
  dealtCount: number;
}

export function Scene({ cards, dealtCount }: SceneProps) {
  // Calculate layout for the fan
  const layout = useMemo(() => {
    return cards.map((card, i) => {
      if (i >= dealtCount) return null; // Not dealt yet, will use initial position in Card component
      
      // Calculate target position for fan layout
      const totalDealt = dealtCount;
      const progress = totalDealt === 1 ? 0.5 : i / (totalDealt - 1); // 0 to 1
      
      // Dynamically map angle range based on count of cards so it looks good with many cards
      const maxAngleRange = Math.PI / 1.5;
      const perCardAngle = 0.15;
      const angleRange = Math.min(maxAngleRange, (totalDealt - 1) * perCardAngle); // Total fan arc
      
      const startAngle = angleRange / 2;
      const currentAngle = startAngle - (progress * angleRange);
      
      const radius = 8;
      const x = Math.sin(currentAngle) * radius;
      // We subtract radius to bring it down, and add a base Y
      const y = Math.cos(currentAngle) * radius - radius + 1; 
      
      // Slight z-stacking so they overlap naturally
      const z = i * 0.02; // Reduced Z-stacking spacing a bit so they sit flatter

      // Deterministic pseudo-random jitter based on index
      const pseudoRandom = (seed: number) => {
        const x = Math.sin(seed) * 10000;
        return x - Math.floor(x);
      };
      
      // Add some deterministic slight randomness
      const randomJitterX = (pseudoRandom(i * 1.1) - 0.5) * 0.1;
      const randomJitterY = (pseudoRandom(i * 1.2) - 0.5) * 0.1;
      const randomRotJitter = (pseudoRandom(i * 1.3) - 0.5) * 0.05;

      return {
        id: card.id,
        targetPosition: [x + randomJitterX, y + randomJitterY, z] as [number, number, number],
        // The rotation must match the fan direction
        targetRotation: [0, 0, -currentAngle + randomRotJitter] as [number, number, number]
      };
    });
  }, [cards, dealtCount]);

  return (
    <div className="w-full h-full absolute inset-0 z-0 bg-gradient-to-b from-indigo-950 to-gray-900 overflow-hidden radial-vignette">
      <Canvas 
        shadows 
        camera={{ position: [0, 0, 8], fov: 45 }}
        dpr={[1, 2]}
        gl={{ powerPreference: 'high-performance', antialias: true, stencil: false }}
        performance={{ min: 0.5 }}
      >
        <fog attach="fog" args={['#111827', 10, 30]} />
        <ambientLight intensity={0.4} />
        <directionalLight 
          castShadow 
          position={[5, 8, 5]} 
          intensity={1.5} 
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
        />
        <pointLight position={[-5, 5, 5]} intensity={0.5} color="#4f46e5" />
        <pointLight position={[5, -5, 5]} intensity={0.5} color="#c026d3" />
        
        {/* Adds a floor shadow */}
        <ContactShadows resolution={1024} scale={20} blur={2} opacity={0.5} far={10} position={[0, -4, 0]} color="#000" />
        
        <PresentationControls
          global
          rotation={[0, 0, 0]}
          polar={[-Math.PI / 4, Math.PI / 4]}
          azimuth={[-Math.PI / 4, Math.PI / 4]}
        >
          <group position={[0, -0.5, 0]}>
            {cards.map((card, i) => {
              const layoutData = layout[i];
              const isDealt = i < dealtCount;
              
              return (
                <Card 
                  key={card.id}
                  id={card.id}
                  suit={card.suit}
                  value={card.value}
                  index={i}
                  isDealt={isDealt}
                  targetPosition={layoutData?.targetPosition || [0, 0, 0]}
                  targetRotation={layoutData?.targetRotation || [0, Math.PI, 0]}
                  // Stagger the dealing delay slightly if multiple elements are dealt 
                  // but we handle "deal sequence" through standard states anyway.
                  // However, adding a small native random delay or sequence delay is nice.
                  delay={0}
                />
              );
            })}
          </group>
        </PresentationControls>

        <Environment preset="studio" />
      </Canvas>
    </div>
  );
}
