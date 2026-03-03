import { useEffect, useRef, useState } from 'react';
import { GestureRecognizer, FilesetResolver } from '@mediapipe/tasks-vision';

export function useHandTracking() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [gesture, setGesture] = useState<string>('None');
  const landmarksRef = useRef<any[]>([]);
  const gestureRef = useRef<string>('None');
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let recognizer: GestureRecognizer;
    let animationFrameId: number;
    let stream: MediaStream;

    async function init() {
      try {
        const vision = await FilesetResolver.forVisionTasks(
          'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.3/wasm'
        );
        recognizer = await GestureRecognizer.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath:
              'https://storage.googleapis.com/mediapipe-models/gesture_recognizer/gesture_recognizer/float16/1/gesture_recognizer.task',
            delegate: 'GPU',
          },
          runningMode: 'VIDEO',
        });

        if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
          stream = await navigator.mediaDevices.getUserMedia({
            video: { width: 640, height: 480 },
          });
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
            videoRef.current.addEventListener('loadeddata', predictWebcam);
          }
        }
        setIsReady(true);
      } catch (err: any) {
        console.error("Error initializing hand tracking:", err);
        setError(err.message || "Failed to initialize camera");
      }
    }

    let lastVideoTime = -1;
    function predictWebcam() {
      if (videoRef.current && recognizer) {
        let startTimeMs = performance.now();
        if (videoRef.current.currentTime !== lastVideoTime) {
          lastVideoTime = videoRef.current.currentTime;
          const results = recognizer.recognizeForVideo(videoRef.current, startTimeMs);
          
          if (results.gestures.length > 0) {
            const newGesture = results.gestures[0][0].categoryName;
            if (newGesture !== gestureRef.current) {
              gestureRef.current = newGesture;
              setGesture(newGesture);
            }
          } else {
            if (gestureRef.current !== 'None') {
              gestureRef.current = 'None';
              setGesture('None');
            }
          }
          
          if (results.landmarks.length > 0) {
            landmarksRef.current = results.landmarks[0];
          } else {
            landmarksRef.current = [];
          }
        }
        animationFrameId = requestAnimationFrame(predictWebcam);
      }
    }

    init();

    return () => {
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
      if (recognizer) recognizer.close();
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  return { videoRef, gesture, landmarksRef, isReady, error };
}
