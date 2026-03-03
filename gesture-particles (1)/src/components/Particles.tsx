import * as THREE from 'three';
import { useRef, useMemo, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';

const COUNT = 10000;

// Shape generators
function getHeartShape() {
  const positions = new Float32Array(COUNT * 3);
  for (let i = 0; i < COUNT; i++) {
    const t = Math.random() * Math.PI * 2;
    const r = Math.random() * 0.5 + 0.5;
    const x = 16 * Math.pow(Math.sin(t), 3);
    const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
    const z = (Math.random() - 0.5) * 2;
    
    const s = 0.15 * r;
    positions[i * 3] = x * s;
    positions[i * 3 + 1] = y * s;
    positions[i * 3 + 2] = z * s;
  }
  return positions;
}

function getFlowerShape() {
  const positions = new Float32Array(COUNT * 3);
  for (let i = 0; i < COUNT; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const r = Math.sin(5 * theta) * Math.sin(5 * phi) * 3;
    
    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    positions[i * 3 + 2] = r * Math.cos(phi);
  }
  return positions;
}

function getSaturnShape() {
  const positions = new Float32Array(COUNT * 3);
  for (let i = 0; i < COUNT; i++) {
    if (i < COUNT * 0.6) {
      // Ring
      const t = Math.random() * Math.PI * 2;
      const r = 3 + Math.random() * 2;
      positions[i * 3] = r * Math.cos(t);
      positions[i * 3 + 1] = (Math.random() - 0.5) * 0.2;
      positions[i * 3 + 2] = r * Math.sin(t);
    } else {
      // Planet
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const r = 2 * Math.cbrt(Math.random());
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi);
    }
  }
  return positions;
}

function getFireworksShape() {
  const positions = new Float32Array(COUNT * 3);
  for (let i = 0; i < COUNT; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const r = Math.random() * 4 + 0.5;
    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    positions[i * 3 + 2] = r * Math.cos(phi);
  }
  return positions;
}

function getSphereShape() {
  const positions = new Float32Array(COUNT * 3);
  for (let i = 0; i < COUNT; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const r = 2.5 * Math.cbrt(Math.random());
    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    positions[i * 3 + 2] = r * Math.cos(phi);
  }
  return positions;
}

const shapes = {
  None: getSphereShape(),
  Closed_Fist: getHeartShape(),
  Open_Palm: getFlowerShape(),
  Pointing_Up: getSaturnShape(),
  Thumb_Up: getFireworksShape(),
  Victory: getSphereShape(),
  ILoveYou: getHeartShape(),
  Thumb_Down: getSphereShape(),
};

const colors = {
  None: new THREE.Color('#ffffff'),
  Closed_Fist: new THREE.Color('#ff3366'),
  Open_Palm: new THREE.Color('#33ff99'),
  Pointing_Up: new THREE.Color('#ffcc00'),
  Thumb_Up: new THREE.Color('#ff66ff'),
  Victory: new THREE.Color('#33ccff'),
  ILoveYou: new THREE.Color('#ff3366'),
  Thumb_Down: new THREE.Color('#666666'),
};

export function Particles({ gesture, landmarksRef }: { gesture: string, landmarksRef: React.MutableRefObject<any[]> }) {
  const pointsRef = useRef<THREE.Points>(null);
  
  const currentPositions = useMemo(() => new Float32Array(COUNT * 3), []);
  const currentColors = useMemo(() => new Float32Array(COUNT * 3), []);
  
  const targetShape = shapes[gesture as keyof typeof shapes] || shapes.None;
  const targetColor = colors[gesture as keyof typeof colors] || colors.None;

  // Initialize
  useEffect(() => {
    for (let i = 0; i < COUNT; i++) {
      currentPositions[i * 3] = targetShape[i * 3];
      currentPositions[i * 3 + 1] = targetShape[i * 3 + 1];
      currentPositions[i * 3 + 2] = targetShape[i * 3 + 2];
      
      currentColors[i * 3] = targetColor.r;
      currentColors[i * 3 + 1] = targetColor.g;
      currentColors[i * 3 + 2] = targetColor.b;
    }
  }, []);

  useFrame((state, delta) => {
    if (!pointsRef.current) return;

    const positions = pointsRef.current.geometry.attributes.position.array as Float32Array;
    const colorsAttr = pointsRef.current.geometry.attributes.color.array as Float32Array;

    let handPos = new THREE.Vector3(0, 0, 0);
    let handActive = false;
    let handScale = 1;

    const landmarks = landmarksRef.current;
    if (landmarks && landmarks.length > 0) {
      const palm = landmarks[9];
      // Map from [0, 1] to [-5, 5]
      // Note: webcam is mirrored usually, so x might need to be inverted
      handPos.set((palm.x - 0.5) * -10, -(palm.y - 0.5) * 10, 0);
      handActive = true;
      
      const wrist = landmarks[0];
      const middleTip = landmarks[12];
      const dist = Math.sqrt(Math.pow(wrist.x - middleTip.x, 2) + Math.pow(wrist.y - middleTip.y, 2));
      handScale = dist * 3; 
    }

    const time = state.clock.elapsedTime;

    for (let i = 0; i < COUNT; i++) {
      // Interpolate positions
      currentPositions[i * 3] += (targetShape[i * 3] - currentPositions[i * 3]) * delta * 3;
      currentPositions[i * 3 + 1] += (targetShape[i * 3 + 1] - currentPositions[i * 3 + 1]) * delta * 3;
      currentPositions[i * 3 + 2] += (targetShape[i * 3 + 2] - currentPositions[i * 3 + 2]) * delta * 3;

      const noiseX = Math.sin(time * 2 + i) * 0.05;
      const noiseY = Math.cos(time * 2 + i) * 0.05;
      const noiseZ = Math.sin(time * 2 + i * 0.5) * 0.05;

      let x = currentPositions[i * 3] + noiseX;
      let y = currentPositions[i * 3 + 1] + noiseY;
      let z = currentPositions[i * 3 + 2] + noiseZ;

      if (handActive) {
        const p = new THREE.Vector3(x, y, z);
        const d = p.distanceTo(handPos);
        if (d < 3) {
          const dir = p.clone().sub(handPos).normalize();
          const force = (3 - d) * 0.5;
          x += dir.x * force;
          y += dir.y * force;
          z += dir.z * force;
        }
      }

      // Apply hand scale
      const scale = 1 + (handActive ? handScale : 0);
      x *= scale;
      y *= scale;
      z *= scale;

      // Apply rotation around Y
      const angle = time * (gesture === 'Pointing_Up' ? 0.5 : 0.1);
      const cosA = Math.cos(angle);
      const sinA = Math.sin(angle);
      const rx = x * cosA - z * sinA;
      const rz = x * sinA + z * cosA;

      positions[i * 3] = rx + (handActive ? handPos.x * 0.5 : 0);
      positions[i * 3 + 1] = y + (handActive ? handPos.y * 0.5 : 0);
      positions[i * 3 + 2] = rz;

      // Interpolate colors
      currentColors[i * 3] += (targetColor.r - currentColors[i * 3]) * delta * 3;
      currentColors[i * 3 + 1] += (targetColor.g - currentColors[i * 3 + 1]) * delta * 3;
      currentColors[i * 3 + 2] += (targetColor.b - currentColors[i * 3 + 2]) * delta * 3;

      colorsAttr[i * 3] = currentColors[i * 3];
      colorsAttr[i * 3 + 1] = currentColors[i * 3 + 1];
      colorsAttr[i * 3 + 2] = currentColors[i * 3 + 2];
    }

    pointsRef.current.geometry.attributes.position.needsUpdate = true;
    pointsRef.current.geometry.attributes.color.needsUpdate = true;
    
    if (handIndicatorRef.current) {
      if (handActive) {
        handIndicatorRef.current.position.copy(handPos);
        handIndicatorRef.current.visible = true;
        handIndicatorRef.current.scale.setScalar(1 + handScale);
      } else {
        handIndicatorRef.current.visible = false;
      }
    }
  });

  const handIndicatorRef = useRef<THREE.Mesh>(null);

  return (
    <group>
      <points ref={pointsRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={COUNT}
            array={new Float32Array(COUNT * 3)}
            itemSize={3}
          />
          <bufferAttribute
            attach="attributes-color"
            count={COUNT}
            array={new Float32Array(COUNT * 3)}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.05}
          vertexColors
          transparent
          opacity={0.8}
          sizeAttenuation
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>
      <mesh ref={handIndicatorRef} visible={false}>
        <sphereGeometry args={[0.2, 16, 16]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.3} blending={THREE.AdditiveBlending} />
      </mesh>
    </group>
  );
}
