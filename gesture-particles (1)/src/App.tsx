import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { useHandTracking } from './components/HandTracker';
import { Particles } from './components/Particles';

export default function App() {
  const { videoRef, gesture, landmarksRef, isReady, error } = useHandTracking();

  return (
    <div className="w-full h-screen bg-black text-white overflow-hidden relative font-sans">
      {/* 3D Canvas */}
      <div className="absolute inset-0 z-0">
        <Canvas camera={{ position: [0, 0, 10], fov: 45 }}>
          <color attach="background" args={['#050505']} />
          <ambientLight intensity={0.5} />
          <Particles gesture={gesture} landmarksRef={landmarksRef} />
          <OrbitControls enablePan={false} enableZoom={false} />
        </Canvas>
      </div>

      {/* UI Overlay */}
      <div className="absolute top-0 left-0 w-full p-6 z-10 pointer-events-none flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold tracking-tighter mb-2">Gesture Particles</h1>
          <p className="text-white/60 text-sm max-w-md">
            Use hand gestures to control the particle system.
            <br />
            Supported gestures: Closed Fist (Heart), Open Palm (Flower), Pointing Up (Saturn), Thumb Up (Fireworks).
          </p>
          {error && (
            <div className="mt-4 px-4 py-2 bg-red-500/20 border border-red-500/50 rounded-lg text-red-200 text-sm">
              {error}
            </div>
          )}
        </div>

        <div className="flex flex-col items-end gap-4">
          <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-4 flex flex-col items-center min-w-[160px]">
            <span className="text-xs uppercase tracking-widest text-white/50 mb-1">Current Gesture</span>
            <span className="text-xl font-medium text-white">{isReady ? gesture.replace('_', ' ') : 'Loading...'}</span>
          </div>
          
          {/* Webcam Feed (Small) */}
          <div className="relative w-48 aspect-video bg-black/50 rounded-xl overflow-hidden border border-white/10 shadow-2xl">
            <video
              ref={videoRef}
              className="w-full h-full object-cover -scale-x-100"
              playsInline
              muted
              autoPlay
            />
            {!isReady && !error && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/80">
                <span className="text-xs text-white/50 animate-pulse">Initializing Camera...</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
