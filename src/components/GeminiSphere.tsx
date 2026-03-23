import { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Sphere, MeshDistortMaterial, Float, Environment } from "@react-three/drei";
import * as THREE from "three";

const EnergySphere = () => {
  const meshRef = useRef<THREE.Mesh>(null);
  const materialRef = useRef<any>(null);

  useFrame(({ clock }) => {
    if (meshRef.current) {
      meshRef.current.rotation.y = clock.getElapsedTime() * 0.15;
      meshRef.current.rotation.x = Math.sin(clock.getElapsedTime() * 0.1) * 0.1;
    }
    if (materialRef.current) {
      materialRef.current.distort = 0.3 + Math.sin(clock.getElapsedTime() * 0.5) * 0.1;
    }
  });

  return (
    <Float speed={2} rotationIntensity={0.3} floatIntensity={0.8}>
      <Sphere ref={meshRef} args={[1.2, 128, 128]}>
        <MeshDistortMaterial
          ref={materialRef}
          color="#7c3aed"
          emissive="#4f46e5"
          emissiveIntensity={0.6}
          roughness={0.15}
          metalness={0.9}
          distort={0.3}
          speed={2}
          transparent
          opacity={0.85}
        />
      </Sphere>
      {/* Inner glow sphere */}
      <Sphere args={[1.0, 64, 64]}>
        <meshBasicMaterial color="#06b6d4" transparent opacity={0.15} />
      </Sphere>
      {/* Outer halo */}
      <Sphere args={[1.6, 32, 32]}>
        <meshBasicMaterial color="#7c3aed" transparent opacity={0.04} side={THREE.BackSide} />
      </Sphere>
    </Float>
  );
};

const Particles = () => {
  const count = 80;
  const positions = useMemo(() => {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 8;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 8;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 8;
    }
    return pos;
  }, []);

  const ref = useRef<THREE.Points>(null);

  useFrame(({ clock }) => {
    if (ref.current) {
      ref.current.rotation.y = clock.getElapsedTime() * 0.02;
      ref.current.rotation.x = clock.getElapsedTime() * 0.01;
    }
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial size={0.03} color="#7c3aed" transparent opacity={0.6} sizeAttenuation />
    </points>
  );
};

interface GeminiSphereProps {
  className?: string;
}

const GeminiSphere = ({ className = "" }: GeminiSphereProps) => {
  return (
    <div className={`pointer-events-none ${className}`}>
      <Canvas
        camera={{ position: [0, 0, 4], fov: 45 }}
        dpr={[1, 1.5]}
        gl={{ antialias: true, alpha: true }}
        style={{ background: "transparent" }}
      >
        <ambientLight intensity={0.3} />
        <pointLight position={[5, 5, 5]} intensity={1} color="#7c3aed" />
        <pointLight position={[-5, -3, 3]} intensity={0.6} color="#06b6d4" />
        <pointLight position={[0, 5, -5]} intensity={0.4} color="#ec4899" />
        <EnergySphere />
        <Particles />
        <Environment preset="night" />
      </Canvas>
    </div>
  );
};

export default GeminiSphere;
