# Quantum Deal

An immersive 3D card dealing animation experience built for the web. 

This project demonstrates a cinematic card dealing sequence featuring a 52-card deck with realistic motion, mid-air flipping, dynamic shadows, and satisfying reveal effects, running at a smooth 120 FPS.

## ✨ Features

- **Cinematic Motion Design**: Powered by GSAP, featuring custom easing, anticipation, and dynamic mid-air flips.
- **Procedural 3D Textures**: Card faces and backs are generated procedurally on the fly using HTML5 Canvas, ensuring extremely crisp resolution without heavy image assets.
- **Dynamic Dealing Options**: Choose to deal a single card, five cards, or the entire deck. The layout automatically fans out beautifully based on the number of cards dealt.
- **Interactive Scene**: Hover over cards to inspect them. Click and drag the scene to rotate around the 3D space using `PresentationControls` from `@react-three/drei`.
- **Realistic Lighting & Shadows**: Utilizes `ContactShadows` and directional lighting for a premium, casino-style aesthetic.

## 🛠️ Stack

- **React & Vite**: Fast development and rendering framework.
- **Three.js (`@react-three/fiber`)**: For rendering the 3D scene, meshes, and lighting.
- **Drei (`@react-three/drei`)**: Helpful utilities for Fiber (PresentationControls, ContactShadows, Environment).
- **GSAP**: Industry-standard animation library for managing complex timelines, overwrites, and easing.
- **Tailwind CSS**: For crafting the beautiful frosted glass user interface and styling overlays.

## 🚀 Getting Started

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Start Development Server**
   ```bash
   npm run dev
   ```

3. **Build for Production**
   ```bash
   npm run build
   ```

## 🎮 How to Use

- Use the **Deal One**, **Deal Five**, or **Deal All** buttons to distribute cards from the deck.
- Hover your mouse over any dealt card to raise it for inspection.
- Drag anywhere in the background to rotate the 3D camera.
- Hit **Reshuffle** to clear the table, generate a new randomized 52-card deck, and neatly stack it back up.
