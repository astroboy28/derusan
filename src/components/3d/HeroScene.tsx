import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Stars, MeshDistortMaterial } from '@react-three/drei';
import * as THREE from 'three';

interface MousePos {
  x: number;
  y: number;
}

interface ShapeConfig {
  pos: [number, number, number];
  type: 'sphere' | 'box' | 'torus';
  color: string;
  scale: number;
  speed: number;
}

function FloatingShapes({ mousePos }: { mousePos: MousePos }) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!groupRef.current) return;
    const time = state.clock.elapsedTime;
    groupRef.current.rotation.y = mousePos.x * 0.3 + time * 0.05;
    groupRef.current.rotation.x = mousePos.y * 0.2;
  });

  const shapes: ShapeConfig[] = [
    { pos: [2.5, 1.5, -1], type: 'sphere', color: '#0ea5e9', scale: 0.8, speed: 0.8 },
    { pos: [-2.8, -1.2, -0.5], type: 'box', color: '#d946ef', scale: 0.6, speed: 1.2 },
    { pos: [0, 2, -2], type: 'torus', color: '#38bdf8', scale: 0.7, speed: 0.6 },
    { pos: [-1.5, 1, 1], type: 'sphere', color: '#e879f9', scale: 0.4, speed: 1.5 },
    { pos: [3, -1, 0.5], type: 'box', color: '#0ea5e9', scale: 0.5, speed: 0.9 },
    { pos: [-3, 0.5, -1.5], type: 'torus', color: '#d946ef', scale: 0.5, speed: 1.1 },
    { pos: [0.5, -2, 0.5], type: 'sphere', color: '#7dd3fc', scale: 0.35, speed: 1.8 },
  ];

  return (
    <group ref={groupRef}>
      {shapes.map((shape, i) => (
        <Float key={i} speed={shape.speed} rotationIntensity={0.5} floatIntensity={1.5}>
          <mesh position={shape.pos} scale={shape.scale}>
            {shape.type === 'sphere' && <sphereGeometry args={[1, 32, 32]} />}
            {shape.type === 'box' && <boxGeometry args={[1.2, 1.2, 1.2]} />}
            {shape.type === 'torus' && <torusGeometry args={[1, 0.3, 16, 64]} />}
            <meshPhysicalMaterial
              color={shape.color}
              transparent
              opacity={0.75}
              roughness={0.1}
              metalness={0.3}
            />
          </mesh>
        </Float>
      ))}
    </group>
  );
}

function CentralOrb({ mousePos }: { mousePos: MousePos }) {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (!meshRef.current) return;
    const time = state.clock.elapsedTime;
    meshRef.current.rotation.y = time * 0.2 + mousePos.x * 0.5;
    meshRef.current.rotation.x = Math.sin(time * 0.3) * 0.2 + mousePos.y * 0.3;
  });

  return (
    <mesh ref={meshRef} position={[0, 0, 0]}>
      <sphereGeometry args={[1.2, 64, 64]} />
      <MeshDistortMaterial
        color="#0ea5e9"
        transparent
        opacity={0.85}
        roughness={0.05}
        metalness={0.6}
        distort={0.35}
        speed={2}
      />
    </mesh>
  );
}

function Particles() {
  const pointsRef = useRef<THREE.Points>(null);
  const count = 200;

  const positions = useMemo(() => {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 15;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 15;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 10;
    }
    return pos;
  }, []);

  useFrame((state) => {
    if (!pointsRef.current) return;
    pointsRef.current.rotation.y = state.clock.elapsedTime * 0.02;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial size={0.05} color="#0ea5e9" transparent opacity={0.6} sizeAttenuation />
    </points>
  );
}

interface HeroSceneProps {
  mousePos: MousePos;
}

const HeroScene: React.FC<HeroSceneProps> = ({ mousePos }) => {
  return (
    <Canvas
      camera={{ position: [0, 0, 6], fov: 60 }}
      style={{ width: '100%', height: '100%' }}
      gl={{ antialias: true, alpha: true }}
      dpr={[1, 2]}
    >
      <ambientLight intensity={0.6} />
      <directionalLight position={[10, 10, 5]} intensity={1} color="#ffffff" />
      <pointLight position={[-5, -5, -5]} intensity={0.8} color="#d946ef" />
      <pointLight position={[5, 5, 5]} intensity={0.6} color="#0ea5e9" />
      <Stars radius={80} depth={50} count={1000} factor={2} saturation={0} fade speed={0.5} />
      <Particles />
      <CentralOrb mousePos={mousePos} />
      <FloatingShapes mousePos={mousePos} />
    </Canvas>
  );
};

export default HeroScene;
