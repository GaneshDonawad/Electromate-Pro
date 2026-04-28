// ============================================
// ELECTROMATE AI — Landing Page
// Crazy 3D animated circuit background
// Glitch text, floating robot, HUD elements
// ============================================

import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import * as THREE from 'three';
import { Zap, ChevronRight, Cpu, Radio, GitBranch } from 'lucide-react';

interface Props {
  onNext: () => void;
}

export const LandingPage = ({ onNext }: Props) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [glitchActive, setGlitchActive] = useState(false);
  const [showEnter, setShowEnter] = useState(false);

  // Glitch effect timer
  useEffect(() => {
    const glitchInterval = setInterval(() => {
      setGlitchActive(true);
      setTimeout(() => setGlitchActive(false), 200);
    }, 3000);

    const enterTimer = setTimeout(() => setShowEnter(true), 2000);

    return () => {
      clearInterval(glitchInterval);
      clearTimeout(enterTimer);
    };
  }, []);

  // Three.js circuit animation
  useEffect(() => {
    if (!mountRef.current) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      60,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    mountRef.current.appendChild(renderer.domElement);
    camera.position.z = 40;

    // Reduced node count for better performance (60 instead of 120)
    const NODE_COUNT = 60;

    // Create many circuit nodes
    const nodes: THREE.Mesh[] = [];
    const velocities: THREE.Vector3[] = [];
    const geometry = new THREE.SphereGeometry(0.2, 6, 6);
    const nodeMaterials: THREE.MeshBasicMaterial[] = [];

    const colors = [0x00d4ff, 0x6c63ff, 0x00ff88, 0xffd700];

    for (let i = 0; i < NODE_COUNT; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: colors[Math.floor(Math.random() * colors.length)],
        transparent: true,
        opacity: 0.8,
      });
      nodeMaterials.push(mat);
      const node = new THREE.Mesh(geometry, mat);
      node.position.set(
        (Math.random() - 0.5) * 100,
        (Math.random() - 0.5) * 70,
        (Math.random() - 0.5) * 30
      );
      velocities.push(
        new THREE.Vector3(
          (Math.random() - 0.5) * 0.05,
          (Math.random() - 0.5) * 0.05,
          0
        )
      );
      nodes.push(node);
      scene.add(node);
    }

    // Lines between nearby nodes — pre-allocated line group
    const lineMat = new THREE.LineBasicMaterial({
      color: 0x00d4ff,
      transparent: true,
      opacity: 0.15,
    });

    const lineGroup = new THREE.Group();
    scene.add(lineGroup);

    let time = 0;
    let animationFrameId: number;
    // Track last rebuild time to avoid over-frequent geometry recreation
    let lastLineUpdateTime = -999;

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      time += 0.008;

      // Move nodes
      nodes.forEach((node, i) => {
        node.position.add(velocities[i]);
        // Bounce off boundaries
        if (Math.abs(node.position.x) > 50) velocities[i].x *= -1;
        if (Math.abs(node.position.y) > 35) velocities[i].y *= -1;

        // Pulse opacity
        const mat = node.material as THREE.MeshBasicMaterial;
        mat.opacity = 0.4 + Math.sin(time * 2 + i) * 0.4;
      });

      // Recreate lines only every ~0.5 seconds (was every ~8 frames = very frequent)
      // Dispose old geometries before creating new ones to prevent memory leak
      if (time - lastLineUpdateTime > 0.5) {
        lastLineUpdateTime = time;

        // Dispose all existing line geometries before clearing
        for (let k = 0; k < lineGroup.children.length; k++) {
          const child = lineGroup.children[k] as THREE.Line;
          child.geometry.dispose();
        }
        // Clear children
        while (lineGroup.children.length > 0) {
          lineGroup.remove(lineGroup.children[0]);
        }

        for (let i = 0; i < nodes.length; i++) {
          for (let j = i + 1; j < nodes.length; j++) {
            const dist = nodes[i].position.distanceTo(nodes[j].position);
            if (dist < 15) {
              const mid = new THREE.Vector3(
                nodes[j].position.x,
                nodes[i].position.y,
                0
              );
              const pts = [nodes[i].position.clone(), mid, nodes[j].position.clone()];
              const geo = new THREE.BufferGeometry().setFromPoints(pts);
              lineGroup.add(new THREE.Line(geo, lineMat));
            }
          }
        }
      }

      // Camera rotation
      camera.position.x = Math.sin(time * 0.1) * 8;
      camera.position.y = Math.cos(time * 0.08) * 5;
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);
    };

    animate();

    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);

      // Dispose all line geometries in the group
      for (let k = 0; k < lineGroup.children.length; k++) {
        const child = lineGroup.children[k] as THREE.Line;
        child.geometry.dispose();
      }

      // Dispose all materials and shared geometry
      geometry.dispose();
      nodeMaterials.forEach(m => m.dispose());
      lineMat.dispose();

      renderer.dispose();
      if (mountRef.current?.contains(renderer.domElement)) {
        mountRef.current.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className="relative min-h-screen bg-em-black flex items-center justify-center overflow-hidden">
      {/* Three.js canvas */}
      <div ref={mountRef} className="absolute inset-0 z-0" />

      {/* Scan line effect */}
      <motion.div
        className="absolute inset-0 z-10 pointer-events-none"
        style={{
          background:
            'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,212,255,0.015) 2px, rgba(0,212,255,0.015) 4px)',
        }}
      />

      {/* Corner HUD brackets */}
      {['top-4 left-4', 'top-4 right-4', 'bottom-4 left-4', 'bottom-4 right-4'].map(
        (pos, i) => (
          <div key={i} className={`absolute ${pos} z-20`}>
            <div
              className="w-8 h-8 border-em-cyan"
              style={{
                borderTopWidth: i < 2 ? 2 : 0,
                borderBottomWidth: i >= 2 ? 2 : 0,
                borderLeftWidth: i % 2 === 0 ? 2 : 0,
                borderRightWidth: i % 2 === 1 ? 2 : 0,
                borderStyle: 'solid',
              }}
            />
          </div>
        )
      )}

      {/* HUD top bar */}
      <div className="absolute top-6 left-1/2 -translate-x-1/2 z-20 flex items-center gap-4 text-xs font-orbitron text-em-cyan/60 tracking-widest">
        <span className="flex items-center gap-1">
          <Radio size={10} className="text-em-green" />
          SYSTEM ONLINE
        </span>
        <span>|</span>
        <span>v2.4.1</span>
        <span>|</span>
        <span className="text-em-yellow">AI READY</span>
      </div>

      {/* Main content */}
      <div className="relative z-20 text-center px-4">
        {/* Robot icon */}
        <motion.div
          initial={{ y: -30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="flex justify-center mb-6"
        >
          <motion.div
            animate={{ y: [0, -8, 0] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
            className="relative"
          >
            {/* Glow effect behind robot */}
            <div className="absolute inset-0 rounded-full blur-2xl bg-em-cyan/20 scale-150" />
            
            <div className="relative w-20 h-20 rounded-2xl bg-gradient-to-br from-em-cyan/20 to-em-purple/20 border border-em-cyan/30 flex items-center justify-center backdrop-blur-sm">
              <Cpu size={40} className="text-em-cyan" />
              {/* Antenna */}
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-px h-3 bg-em-cyan" />
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-em-cyan animate-pulse" />
            </div>
          </motion.div>
        </motion.div>

        {/* ELECTROMATE text with glitch */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, delay: 0.4 }}
        >
          <h1
            className="font-orbitron font-black text-6xl md:text-8xl mb-2 select-none"
            style={{
              textShadow: glitchActive
                ? '3px 0 #FF6B6B, -3px 0 #00D4FF, 0 2px #00FF88'
                : '0 0 40px rgba(0, 212, 255, 0.5)',
              transform: glitchActive
                ? `translate(${Math.random() * 4 - 2}px, 0)`
                : 'none',
            }}
          >
            <span className="text-white">ELECTRO</span>
            <span className="text-em-cyan">MATE</span>
          </h1>

          <motion.h2
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="font-orbitron text-xl md:text-2xl text-em-purple tracking-[0.3em] mb-2"
          >
            A · I
          </motion.h2>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
            className="font-rajdhani text-gray-400 text-base md:text-lg tracking-wide"
          >
            Electronics • IoT • Code Generation • Intelligence
          </motion.p>
        </motion.div>

        {/* Stats row */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.3 }}
          className="flex justify-center gap-8 mt-8 mb-10"
        >
          {[
            { icon: Cpu, label: 'AI Powered', color: 'text-em-cyan' },
            { icon: Zap, label: 'Real-time', color: 'text-em-yellow' },
            { icon: GitBranch, label: 'IoT Expert', color: 'text-em-green' },
          ].map(item => (
            <div key={item.label} className="flex flex-col items-center gap-1">
              <item.icon size={18} className={item.color} />
              <span className="text-xs font-rajdhani text-gray-500">
                {item.label}
              </span>
            </div>
          ))}
        </motion.div>

        {/* Enter button */}
        <AnimatePresence>
          {showEnter && (
            <motion.button
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              onClick={onNext}
              className="group relative px-10 py-4 font-orbitron text-sm tracking-widest text-em-black bg-em-cyan rounded-full overflow-hidden transition-all hover:shadow-[0_0_40px_rgba(0,212,255,0.6)]"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.97 }}
            >
              <motion.div
                className="absolute inset-0 bg-em-purple"
                initial={{ x: '-100%' }}
                whileHover={{ x: '0%' }}
                transition={{ duration: 0.3 }}
              />
              <span className="relative z-10 flex items-center gap-2 group-hover:text-white transition-colors">
                INITIALIZE SYSTEM
                <ChevronRight size={16} />
              </span>
            </motion.button>
          )}
        </AnimatePresence>

        {/* Bottom hint */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 0.5, 0] }}
          transition={{ delay: 3, duration: 3, repeat: Infinity }}
          className="mt-6 text-xs font-rajdhani text-gray-600"
        >
          Scroll down or click to continue
        </motion.p>
      </div>
    </div>
  );
};