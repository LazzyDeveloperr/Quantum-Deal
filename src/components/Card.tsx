import React, { useRef, useMemo, useEffect, useState } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import gsap from 'gsap';
import { generateCardTexture } from '../utils/textureGenerator';

interface CardProps {
  id: string;
  suit: string;
  value: string;
  index: number; // to determine slight Z-offset in deck
  targetPosition: [number, number, number];
  targetRotation: [number, number, number];
  isDealt: boolean;
  delay?: number;
  onDealComplete?: () => void;
}

const CARD_WIDTH = 2;
const CARD_HEIGHT = 2.8;
const CARD_THICKNESS = 0.02;

export function Card({ 
  suit, 
  value, 
  index, 
  targetPosition, 
  targetRotation, 
  isDealt,
  delay = 0,
  onDealComplete
}: CardProps) {
  const meshRef = useRef<THREE.Group>(null);
  const frontTexture = useMemo(() => generateCardTexture(suit, value, false), [suit, value]);
  const backTexture = useMemo(() => generateCardTexture(suit, value, true), [suit, value]);
  
  // Custom highlight parameters
  const materialRef = useRef<THREE.MeshStandardMaterial>(null);
  
  // Setup initial deck position
  const initialPosition = useMemo<[number, number, number]>(() => {
    return [0, -3.5, index * 0.005]; 
  }, [index]);
  
  const initialRotation = useMemo<[number, number, number]>(() => {
    // Face down, tilted slightly
    return [-Math.PI / 2 + 0.1, Math.PI, 0]; 
  }, []);

  const [hovered, setHovered] = useState(false);

  const hasBeenDealtRef = useRef(false);

  useEffect(() => {
    if (!meshRef.current) return;
    
    if (isDealt) {
      if (!hasBeenDealtRef.current) {
        hasBeenDealtRef.current = true;
        // FIRST TIME DEALING
        // 1. Anticipation (draw back slightly)
        const tl = gsap.timeline({
          delay: delay,
          onComplete: () => {
            if (onDealComplete) onDealComplete();
          }
        });
        
        tl.to(meshRef.current.position, {
          z: initialPosition[2] - 0.2, // dip down slightly
          y: initialPosition[1] - 0.2,
          duration: 0.15,
          ease: 'power2.in'
        });
        
        // Calculate random spins
        const randomYSpins = Math.floor(Math.random() * 2) + 1; // 1 or 2 extra spins
        const targetRotY = targetRotation[1] + (Math.PI * 2 * randomYSpins);
        
        tl.to(meshRef.current.position, {
          x: targetPosition[0],
          y: targetPosition[1],
          z: targetPosition[2],
          duration: 0.8,
          ease: 'back.out(1.2)'
        }, "+=0");

        tl.to(meshRef.current.rotation, {
          x: targetRotation[0],
          y: targetRotY,
          z: targetRotation[2],
          duration: 0.8,
          ease: 'power2.inOut'
        }, "<"); 
      } else {
        // ALREADY DEALT: Just move gently to new fan position
        gsap.to(meshRef.current.position, {
          x: targetPosition[0],
          y: targetPosition[1],
          z: targetPosition[2],
          duration: 0.6,
          ease: 'power2.out',
          overwrite: 'auto'
        });
        gsap.to(meshRef.current.rotation, {
          x: targetRotation[0],
          z: targetRotation[2],
          duration: 0.6,
          ease: 'power2.out',
          overwrite: 'auto'
        });
      }
    } else {
      // Return to deck
      hasBeenDealtRef.current = false;
      gsap.to(meshRef.current.position, {
        x: initialPosition[0],
        y: initialPosition[1],
        z: initialPosition[2],
        duration: 0.5,
        ease: 'power2.out',
        delay: delay * 0.5,
        overwrite: 'auto'
      });
      gsap.to(meshRef.current.rotation, {
        x: initialRotation[0],
        y: initialRotation[1],
        z: initialRotation[2],
        duration: 0.5,
        ease: 'power2.out',
        delay: delay * 0.5,
        overwrite: 'auto'
      });
    }
  }, [isDealt, targetPosition, targetRotation, initialPosition, initialRotation, delay, onDealComplete]);

  // Hover effect using gsap
  useEffect(() => {
    if (!isDealt || !meshRef.current) return;
    
    if (hovered) {
      gsap.to(meshRef.current.position, {
        y: targetPosition[1] + 0.3, // Lift up
        z: targetPosition[2] + 0.5, // Move towards camera
        duration: 0.3,
        ease: 'power2.out',
        overwrite: 'auto'
      });
      gsap.to(meshRef.current.rotation, {
        x: 0, // Reset tilt to face camera more directly
        y: 0,
        duration: 0.3,
        ease: 'power2.out',
        overwrite: 'auto'
      });
    } else {
      gsap.to(meshRef.current.position, {
        y: targetPosition[1],
        z: targetPosition[2],
        duration: 0.3,
        ease: 'power2.out',
        overwrite: 'auto'
      });
      gsap.to(meshRef.current.rotation, {
        x: targetRotation[0],
        y: targetRotation[1],
        z: targetRotation[2],
        duration: 0.3,
        ease: 'power2.out',
        overwrite: 'auto'
      });
    }
  }, [hovered, isDealt, targetPosition, targetRotation]);

  const materials = useMemo(() => {
    const sideMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.6 });
    const frontMat = new THREE.MeshStandardMaterial({ 
      map: frontTexture, 
      roughness: 0.3,
      metalness: 0.1,
    });
    const backMat = new THREE.MeshStandardMaterial({ 
      map: backTexture,
      roughness: 0.4,
      metalness: 0.2,
    });
    
    // BoxGeometry mapping: Right, Left, Top, Bottom, Front(+Z), Back(-Z)
    return [sideMat, sideMat, sideMat, sideMat, frontMat, backMat];
  }, [frontTexture, backTexture]);

  return (
    <group 
      ref={meshRef} 
      position={initialPosition} 
      rotation={initialRotation}
      onPointerOver={() => isDealt && setHovered(true)}
      onPointerOut={() => isDealt && setHovered(false)}
    >
      <mesh castShadow receiveShadow geometry={new THREE.BoxGeometry(CARD_WIDTH, CARD_HEIGHT, CARD_THICKNESS)} material={materials}>
      </mesh>
    </group>
  );
}
