// ============================================
// ELECTROMATE AI — Animated Circuit Background
// Three.js 3D circuit nodes + lines
// ============================================

import { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface Props {
  intensity?: 'low' | 'medium' | 'high';
}

export const AnimatedBackground = ({ intensity = 'medium' }: Props) => {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!mountRef.current) return;

    // Scene setup
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setClearColor(0x000000, 0);
    mountRef.current.appendChild(renderer.domElement);

    camera.position.z = 30;

    // Node count based on intensity
    const nodeCount = intensity === 'high' ? 80 : intensity === 'medium' ? 50 : 30;

    // Create circuit nodes (glowing spheres)
    const nodes: THREE.Mesh[] = [];
    const nodePositions: THREE.Vector3[] = [];

    const nodeGeometry = new THREE.SphereGeometry(0.15, 8, 8);
    const nodeMaterials = [
      new THREE.MeshBasicMaterial({ color: 0x00d4ff }),
      new THREE.MeshBasicMaterial({ color: 0x6c63ff }),
      new THREE.MeshBasicMaterial({ color: 0x00ff88 }),
    ];

    for (let i = 0; i < nodeCount; i++) {
      const material = nodeMaterials[Math.floor(Math.random() * nodeMaterials.length)];
      const node = new THREE.Mesh(nodeGeometry, material);
      const position = new THREE.Vector3(
        (Math.random() - 0.5) * 80,
        (Math.random() - 0.5) * 50,
        (Math.random() - 0.5) * 20
      );
      node.position.copy(position);
      nodePositions.push(position);
      nodes.push(node);
      scene.add(node);
    }

    // Create L-shaped circuit connections
    const lineMaterial = new THREE.LineBasicMaterial({
      color: 0x00d4ff,
      transparent: true,
      opacity: 0.3,
    });

    const connections: THREE.Line[] = [];
    const connectionMaterials: THREE.LineBasicMaterial[] = [];

    for (let i = 0; i < nodeCount; i++) {
      for (let j = i + 1; j < nodeCount; j++) {
        const dist = nodePositions[i].distanceTo(nodePositions[j]);
        if (dist < 18) {
          // L-shaped routing
          const mid = new THREE.Vector3(
            nodePositions[j].x,
            nodePositions[i].y,
            (nodePositions[i].z + nodePositions[j].z) / 2
          );

          const points = [nodePositions[i], mid, nodePositions[j]];
          const geometry = new THREE.BufferGeometry().setFromPoints(points);
          const mat = lineMaterial.clone();
          const line = new THREE.Line(geometry, mat);
          connections.push(line);
          connectionMaterials.push(mat);
          scene.add(line);
        }
      }
    }

    // Pulse animation data
    let time = 0;
    let animationFrameId: number;

    // Animation loop
    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      time += 0.01;

      // Faster node pulsing
      nodes.forEach((node, i) => {
        const scale = 1 + Math.sin(time * 3 + i * 0.5) * 0.4;
        node.scale.setScalar(scale);
      });

      // Animate line opacity
      connectionMaterials.forEach((mat, i) => {
        mat.opacity = 0.05 + Math.abs(Math.sin(time * 0.8 + i * 0.2)) * 0.4;
      });

      // More pronounced camera drift and rotation
      camera.position.x = Math.sin(time * 0.15) * 12;
      camera.position.y = Math.cos(time * 0.12) * 8;
      camera.position.z = 30 + Math.sin(time * 0.1) * 10; // Zoom in/out depth
      
      scene.rotation.y = time * 0.05; // Scene rotation for depth
      scene.rotation.x = Math.sin(time * 0.03) * 0.1;
      
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);
    };

    animate();

    // Handle resize
    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      if (mountRef.current && renderer.domElement.parentNode) {
        mountRef.current.removeChild(renderer.domElement);
      }
      renderer.dispose();
      // Dispose geometry and all materials
      nodeGeometry.dispose();
      nodeMaterials.forEach(m => m.dispose());
      lineMaterial.dispose();
      connections.forEach(c => {
        c.geometry.dispose();
      });
      connectionMaterials.forEach(m => m.dispose());
    };
  }, [intensity]);

  return (
    <div
      ref={mountRef}
      className="fixed inset-0 pointer-events-none z-0"
      style={{ opacity: 0.6 }}
    />
  );
};