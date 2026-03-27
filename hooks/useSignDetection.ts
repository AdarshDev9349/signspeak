"use client";
import { useEffect, useRef, useState, useCallback } from "react";

export interface DetectedSign {
  letter: string;
  confidence: number; // 0–10 scale from fingerpose
}

export function useSignDetection(
  videoRef: React.RefObject<HTMLVideoElement | null>,
  canvasRef: React.RefObject<HTMLCanvasElement | null>,
  active: boolean
) {
  const [detected, setDetected] = useState<DetectedSign | null>(null);
  const [loading, setLoading] = useState(false);
  const handsRef = useRef<any>(null);
  const gestureEstimatorRef = useRef<any>(null);
  const mountedRef = useRef(true);
  const lastEstimateRef = useRef(0);
  const historyRef = useRef<Array<{ letter: string; score: number; time: number }>>([]);
  const stableLetterRef = useRef<string | null>(null);

  const ESTIMATE_INTERVAL_MS = 180;
  const MIN_SCORE = 7.0;
  const STABILITY_WINDOW_MS = 900;
  const MIN_STABLE_HITS = 3;
  const MIN_MARGIN = 0.35;
  const STICKINESS_BONUS = 0.4;

  const initML = useCallback(async () => {
    if (typeof window === 'undefined') return;
    setLoading(true);

    try {
      // Dynamic imports to avoid SSR issues
      const [{ Hands, HAND_CONNECTIONS }, fp, handsignsModule] = await Promise.all([
        import('@mediapipe/hands'),
        import('fingerpose'),
        import('../lib/handsigns/index.js'),
      ]);

      if (!gestureEstimatorRef.current) {
        const handsigns = handsignsModule.default;
        const knownGestures = [
          fp.Gestures.ThumbsUpGesture,
          handsigns.aSign,
          handsigns.bSign,
          handsigns.cSign,
          handsigns.dSign,
          handsigns.eSign,
          handsigns.fSign,
          handsigns.gSign,
          handsigns.hSign,
          handsigns.iSign,
          handsigns.jSign,
          handsigns.kSign,
          handsigns.lSign,
          handsigns.mSign,
          handsigns.nSign,
          handsigns.oSign,
          handsigns.pSign,
          handsigns.qSign,
          handsigns.rSign,
          handsigns.sSign,
          handsigns.tSign,
          handsigns.uSign,
          handsigns.vSign,
          handsigns.wSign,
          handsigns.xSign,
          handsigns.ySign,
          handsigns.zSign,
        ];
        gestureEstimatorRef.current = new fp.GestureEstimator(knownGestures);
      }

      const hands = new Hands({
        locateFile: (file: string) =>
          `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`,
      });

      hands.setOptions({
        maxNumHands:        1,
        modelComplexity:    1,
        minDetectionConfidence: 0.7,
        minTrackingConfidence:  0.5,
      });

      hands.onResults((results: any) => {
        if (!mountedRef.current) return;
        const canvas = canvasRef.current;
        const video  = videoRef.current;
        if (!canvas || !video) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        canvas.width  = video.videoWidth  || 640;
        canvas.height = video.videoHeight || 480;
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
          const landmarks = results.multiHandLandmarks[0];

          // Draw skeleton
          if (HAND_CONNECTIONS) {
            // Draw connectors
            for (const [start, end] of HAND_CONNECTIONS) {
              const s = landmarks[start];
              const e = landmarks[end];
              ctx.beginPath();
              ctx.moveTo(s.x * canvas.width, s.y * canvas.height);
              ctx.lineTo(e.x * canvas.width, e.y * canvas.height);
              ctx.strokeStyle = '#0D6EFD';
              ctx.lineWidth   = 2;
              ctx.stroke();
            }
          }

          // Draw dots
          for (const lm of landmarks) {
            ctx.beginPath();
            ctx.arc(lm.x * canvas.width, lm.y * canvas.height, 4, 0, Math.PI * 2);
            ctx.fillStyle = '#FFFFFF';
            ctx.fill();
            ctx.strokeStyle = '#0D6EFD';
            ctx.lineWidth   = 1.5;
            ctx.stroke();
          }

          // Classify gesture (throttled for stability)
          if (gestureEstimatorRef.current) {
            const now = performance.now();
            if (now - lastEstimateRef.current > ESTIMATE_INTERVAL_MS) {
              lastEstimateRef.current = now;

              const estimateLetter = (points: number[][]) => {
                const result = gestureEstimatorRef.current.estimate(points, 6.5);
                const gestures = result?.gestures ?? [];
                if (!gestures.length) return null;

                const lettersOnly = gestures
                  .map((gesture: any) => ({
                    letter: String(gesture.name || '').toUpperCase(),
                    score: Number(gesture.score ?? 0),
                  }))
                  .filter((item: { letter: string; score: number }) => /^[A-Z]$/.test(item.letter));

                if (!lettersOnly.length) return null;

                lettersOnly.sort((a: { score: number }, b: { score: number }) => b.score - a.score);
                const best = lettersOnly[0];
                const second = lettersOnly[1];

                // If top-2 are too close, classification is ambiguous for this frame.
                if (second && best.score - second.score < MIN_MARGIN) {
                  return null;
                }

                return { letter: best.letter, score: best.score };
              };

              const baseLm3D = landmarks.map((landmark: any) => [
                landmark.x * canvas.width,
                landmark.y * canvas.height,
                landmark.z,
              ]);

              const mirroredLm3D = baseLm3D.map(([x, y, z]: number[]) => [
                canvas.width - x,
                y,
                z,
              ]);

              const directEstimate = estimateLetter(baseLm3D);
              const mirroredEstimate = estimateLetter(mirroredLm3D);

              let chosen = directEstimate;
              if (!chosen || (mirroredEstimate && mirroredEstimate.score > chosen.score)) {
                chosen = mirroredEstimate;
              }

              const cutoffTime = Date.now() - STABILITY_WINDOW_MS;
              historyRef.current = historyRef.current.filter(item => item.time >= cutoffTime);

              if (!chosen || chosen.score < MIN_SCORE) {
                if (historyRef.current.length === 0) {
                  stableLetterRef.current = null;
                  setDetected(null);
                }
                return;
              }

              const nowTs = Date.now();
              historyRef.current.push({ letter: chosen.letter, score: chosen.score, time: nowTs });
              historyRef.current = historyRef.current.filter(item => item.time >= nowTs - STABILITY_WINDOW_MS);

              const grouped: Record<string, { count: number; scoreSum: number; weighted: number }> = {};
              for (const item of historyRef.current) {
                if (!grouped[item.letter]) {
                  grouped[item.letter] = { count: 0, scoreSum: 0, weighted: 0 };
                }
                grouped[item.letter].count += 1;
                grouped[item.letter].scoreSum += item.score;

                // Recency-weighted vote: newest samples contribute more.
                const age = Math.max(0, nowTs - item.time);
                const recency = 1 - Math.min(1, age / STABILITY_WINDOW_MS);
                grouped[item.letter].weighted += item.score * (0.5 + recency);
              }

              let bestLetter = '';
              let bestCount = 0;
              let bestAvg = 0;
              let bestWeighted = 0;

              for (const [letter, metrics] of Object.entries(grouped)) {
                const avg = metrics.scoreSum / Math.max(1, metrics.count);

                // Hysteresis: keep currently stable letter unless clearly beaten.
                const sticky = stableLetterRef.current === letter ? STICKINESS_BONUS : 0;
                const weighted = metrics.weighted + sticky;

                if (
                  weighted > bestWeighted ||
                  (weighted === bestWeighted && metrics.count > bestCount) ||
                  (weighted === bestWeighted && metrics.count === bestCount && avg > bestAvg)
                ) {
                  bestLetter = letter;
                  bestCount = metrics.count;
                  bestAvg = avg;
                  bestWeighted = weighted;
                }
              }

              if (bestLetter && bestCount >= MIN_STABLE_HITS) {
                stableLetterRef.current = bestLetter;
                setDetected({ letter: bestLetter, confidence: bestAvg });
              }
            }
          }
        } else {
          historyRef.current = [];
          stableLetterRef.current = null;
          setDetected(null);
        }
      });

      handsRef.current = hands;
      setLoading(false);
    } catch (err) {
      console.error('ML init error:', err);
      setLoading(false);
    }
  }, [canvasRef, videoRef]);

  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);

  useEffect(() => {
    if (!active) {
      return;
    }

    let animFrame: number;
    let stopped = false;

    const runLoop = async () => {
      if (!handsRef.current) await initML();
      const video = videoRef.current;
      if (!video || !handsRef.current) return;

      const process = async () => {
        if (stopped || !mountedRef.current) return;
        if (video.readyState >= 2) {
          await handsRef.current.send({ image: video });
        }
        animFrame = requestAnimationFrame(process);
      };
      process();
    };

    runLoop();

    return () => {
      stopped = true;
      cancelAnimationFrame(animFrame);
    };
  }, [active, initML, videoRef]);

  return { detected, loading };
}
