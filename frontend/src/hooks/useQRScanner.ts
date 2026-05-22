import { useCallback, useEffect, useRef, useState } from 'react';
import { decodeQrFromImageData } from '../utils/qrDecoder';

type ScanStatus = 'idle' | 'pending' | 'scanning' | 'done' | 'error';

export function useQRScanner() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [mediaStream, setMediaStream] = useState<MediaStream | null>(null);
  const [status, setStatus] = useState<ScanStatus>('idle');
  const [scannedText, setScannedText] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const animationRef = useRef<number | null>(null);

  const stopScan = useCallback(() => {
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
      animationRef.current = null;
    }

    if (mediaStream) {
      mediaStream.getTracks().forEach((track) => track.stop());
      setMediaStream(null);
    }

    setStatus('idle');
  }, [mediaStream]);

  const scanFrame = useCallback(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;

    if (!video || !canvas || video.readyState !== HTMLMediaElement.HAVE_ENOUGH_DATA) {
      animationRef.current = requestAnimationFrame(scanFrame);
      return;
    }

    const context = canvas.getContext('2d');
    if (!context) {
      setError('Unable to access canvas context');
      setStatus('error');
      return;
    }

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
    const result = decodeQrFromImageData(imageData);

    if (result) {
      setScannedText(result);
      setStatus('done');
      stopScan();
      return;
    }

    animationRef.current = requestAnimationFrame(scanFrame);
  }, [stopScan]);

  const startScan = useCallback(async () => {
    setStatus('pending');
    setError(null);
    setScannedText(null);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      setMediaStream(stream);

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }

      setStatus('scanning');
      animationRef.current = requestAnimationFrame(scanFrame);
    } catch (err) {
      setError('Unable to access camera. Please allow camera permission or try a different device.');
      setStatus('error');
    }
  }, [scanFrame]);

  useEffect(() => {
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      if (mediaStream) {
        mediaStream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [mediaStream]);

  return {
    videoRef,
    canvasRef,
    status,
    scannedText,
    error,
    startScan,
    stopScan,
  };
}
