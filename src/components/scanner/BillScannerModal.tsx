import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  ScanLine,
  Camera,
  Upload,
  Search,
  Zap,
  ZapOff,
  SwitchCamera,
  AlertCircle,
  CheckCircle2,
  FileText,
  Sparkles,
} from 'lucide-react';
import jsQR from 'jsqr';
import { formatCurrency, formatDate } from '@/lib/utils';
import type { Bill } from '@/types';

interface BillScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  bills: Bill[];
  onSelectBill: (bill: Bill) => void;
}

export const BillScannerModal: React.FC<BillScannerModalProps> = ({
  isOpen,
  onClose,
  bills,
  onSelectBill,
}) => {
  const [mode, setMode] = useState<'camera' | 'upload' | 'manual'>('camera');
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [torchOn, setTorchOn] = useState(false);
  const [hasTorch, setHasTorch] = useState(false);
  const [scannedResult, setScannedResult] = useState<string | null>(null);
  const [manualSearchQuery, setManualSearchQuery] = useState('');

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animFrameIdRef = useRef<number | null>(null);

  // Sound effect on scan
  const playBeep = () => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, ctx.currentTime); // High pitched pleasant chime
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.15);
    } catch {}
  };

  // Start Camera Stream
  const startCamera = async () => {
    stopCamera();
    setCameraError(null);
    setScannedResult(null);

    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Camera not supported on this browser/device.');
      }

      const constraints: MediaStreamConstraints = {
        video: {
          facingMode: { ideal: facingMode },
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.setAttribute('playsinline', 'true');
        await videoRef.current.play();
        setCameraActive(true);

        // Check torch capability
        const track = stream.getVideoTracks()[0];
        const capabilities: any = track.getCapabilities ? track.getCapabilities() : {};
        setHasTorch(!!capabilities.torch);

        // Begin frame scanning loop
        scanFrame();
      }
    } catch (err: any) {
      console.warn('[Scanner] Camera start error:', err);
      setCameraError(
        err.name === 'NotAllowedError'
          ? 'Camera permission denied. Please allow camera access in browser settings.'
          : 'Could not access device camera. You can still upload a photo of the bill or search by Bill number.'
      );
      setCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (animFrameIdRef.current) {
      cancelAnimationFrame(animFrameIdRef.current);
      animFrameIdRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
    setTorchOn(false);
  };

  // Toggle Flashlight
  const toggleTorch = async () => {
    if (!streamRef.current) return;
    const track = streamRef.current.getVideoTracks()[0];
    if (track && hasTorch) {
      try {
        const nextState = !torchOn;
        await (track as any).applyConstraints({
          advanced: [{ torch: nextState }],
        });
        setTorchOn(nextState);
      } catch (err) {
        console.error('Torch error:', err);
      }
    }
  };

  // Real-time Video Frame Processing Loop
  const scanFrame = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || video.readyState !== video.HAVE_ENOUGH_DATA) {
      animFrameIdRef.current = requestAnimationFrame(scanFrame);
      return;
    }

    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const code = jsQR(imageData.data, imageData.width, imageData.height, {
      inversionAttempts: 'dontInvert',
    });

    if (code && code.data) {
      handleDecodedData(code.data);
      return; // Stop scanning once detected
    }

    animFrameIdRef.current = requestAnimationFrame(scanFrame);
  };

  // Process decoded QR or Barcode string
  const handleDecodedData = (rawText: string) => {
    playBeep();
    setScannedResult(rawText);
    stopCamera();

    // Match logic:
    // Format 1: LEKHA:BILL:{shopId}:{billId}:{billNumber}:{amount}
    // Format 2: JSON payload
    // Format 3: Raw Bill ID or Bill Number (e.g. BILL-0001)
    let matchedBill: Bill | undefined;

    if (rawText.startsWith('LEKHA:BILL:')) {
      const parts = rawText.split(':');
      const billId = parts[3];
      const billNo = parts[4];
      matchedBill = bills.find((b) => b.id === billId || b.billNumber === billNo);
    } else {
      try {
        const json = JSON.parse(rawText);
        matchedBill = bills.find((b) => b.id === json.billId || b.billNumber === json.billNo);
      } catch {
        matchedBill = bills.find(
          (b) =>
            b.id === rawText.trim() ||
            b.billNumber.toLowerCase() === rawText.trim().toLowerCase()
        );
      }
    }

    if (matchedBill) {
      setTimeout(() => {
        onSelectBill(matchedBill!);
      }, 500);
    }
  };

  // Process File Upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.drawImage(img, 0, 0);
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const code = jsQR(imageData.data, imageData.width, imageData.height);
        if (code && code.data) {
          handleDecodedData(code.data);
        } else {
          alert('Could not find a valid QR code in this image. Please try a clearer photo or enter Bill # manually.');
        }
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  // Lifecycle
  useEffect(() => {
    if (isOpen && mode === 'camera') {
      startCamera();
    } else {
      stopCamera();
    }
    return () => {
      stopCamera();
    };
  }, [isOpen, mode, facingMode]);

  if (!isOpen) return null;

  const filteredBills = bills.filter(
    (b) =>
      b.billNumber.toLowerCase().includes(manualSearchQuery.toLowerCase()) ||
      b.customerName.toLowerCase().includes(manualSearchQuery.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-3 sm:p-6 overflow-y-auto animate-fade-in">
      <div className="w-full max-w-md bg-bg-surface border border-border-subtle rounded-3xl p-5 shadow-2xl space-y-4 my-auto relative">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-border-subtle">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-emerald-500/15 text-emerald-500 flex items-center justify-center shadow">
              <ScanLine className="w-5 h-5 stroke-[2.2]" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-extrabold text-text-primary tracking-tight">
                Bill QR Scanner
              </h2>
              <p className="text-[11px] text-text-secondary">
                Scan printed bill QR code for instant record retrieval
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              stopCamera();
              onClose();
            }}
            aria-label="Close Scanner"
            className="w-8 h-8 rounded-full bg-bg-elevated hover:bg-border-subtle flex items-center justify-center text-text-muted hover:text-text-primary transition-all"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Switcher: Camera | Upload Photo | Manual Search */}
        <div className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl bg-bg-elevated border border-border-subtle text-xs">
          <button
            onClick={() => setMode('camera')}
            className={`py-1.5 px-2 rounded-xl font-bold flex items-center justify-center gap-1.5 transition-all ${
              mode === 'camera'
                ? 'bg-emerald-500 text-white shadow-sm'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            <Camera className="w-3.5 h-3.5" />
            <span>Live Scan</span>
          </button>

          <button
            onClick={() => setMode('upload')}
            className={`py-1.5 px-2 rounded-xl font-bold flex items-center justify-center gap-1.5 transition-all ${
              mode === 'upload'
                ? 'bg-emerald-500 text-white shadow-sm'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Upload Photo</span>
          </button>

          <button
            onClick={() => setMode('manual')}
            className={`py-1.5 px-2 rounded-xl font-bold flex items-center justify-center gap-1.5 transition-all ${
              mode === 'manual'
                ? 'bg-emerald-500 text-white shadow-sm'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            <Search className="w-3.5 h-3.5" />
            <span>Search</span>
          </button>
        </div>

        {/* MODE 1: Camera Scanner Viewfinder */}
        {mode === 'camera' && (
          <div className="space-y-3">
            <div className="relative w-full aspect-square max-h-[300px] rounded-2xl bg-black overflow-hidden border border-emerald-500/30 shadow-inner flex items-center justify-center">
              {cameraError ? (
                <div className="p-4 text-center space-y-2 max-w-xs">
                  <AlertCircle className="w-8 h-8 text-rose-500 mx-auto" />
                  <p className="text-xs text-rose-400 font-medium leading-relaxed">{cameraError}</p>
                  <button
                    onClick={() => setMode('upload')}
                    className="px-3 py-1.5 rounded-xl bg-bg-elevated border border-border-subtle text-xs text-text-primary font-bold mt-2"
                  >
                    Upload Bill Image Instead
                  </button>
                </div>
              ) : (
                <>
                  <video
                    ref={videoRef}
                    className="w-full h-full object-cover"
                    autoPlay
                    playsInline
                    muted
                  />
                  <canvas ref={canvasRef} className="hidden" />

                  {/* Viewfinder Target Overlay */}
                  <div className="absolute inset-0 pointer-events-none flex items-center justify-center p-8">
                    <div className="w-56 h-56 relative border-2 border-emerald-500/50 rounded-2xl">
                      {/* Corner Accents */}
                      <div className="absolute -top-1 -left-1 w-6 h-6 border-t-4 border-l-4 border-emerald-400 rounded-tl-lg" />
                      <div className="absolute -top-1 -right-1 w-6 h-6 border-t-4 border-r-4 border-emerald-400 rounded-tr-lg" />
                      <div className="absolute -bottom-1 -left-1 w-6 h-6 border-b-4 border-l-4 border-emerald-400 rounded-bl-lg" />
                      <div className="absolute -bottom-1 -right-1 w-6 h-6 border-b-4 border-r-4 border-emerald-400 rounded-br-lg" />

                      {/* Animated Green Laser Scan Line */}
                      <div className="w-full h-0.5 bg-gradient-to-r from-transparent via-emerald-400 to-transparent shadow-[0_0_12px_#10B981] animate-bounce-subtle mt-24" />
                    </div>
                  </div>

                  {/* Camera Control Overlays */}
                  <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between px-2">
                    {hasTorch ? (
                      <button
                        onClick={toggleTorch}
                        className={`w-9 h-9 rounded-xl flex items-center justify-center backdrop-blur-md border ${
                          torchOn
                            ? 'bg-amber-500 text-black border-amber-400'
                            : 'bg-black/60 text-white border-white/20'
                        }`}
                      >
                        {torchOn ? <Zap className="w-4 h-4" /> : <ZapOff className="w-4 h-4" />}
                      </button>
                    ) : <div />}

                    <button
                      onClick={() =>
                        setFacingMode((prev) =>
                          prev === 'environment' ? 'user' : 'environment'
                        )
                      }
                      className="w-9 h-9 rounded-xl flex items-center justify-center bg-black/60 backdrop-blur-md border border-white/20 text-white active:scale-95"
                    >
                      <SwitchCamera className="w-4 h-4" />
                    </button>
                  </div>
                </>
              )}
            </div>

            <p className="text-center text-[11px] text-text-secondary">
              Point camera at the QR code printed on the bottom of any LEKHA bill.
            </p>
          </div>
        )}

        {/* MODE 2: Photo Upload */}
        {mode === 'upload' && (
          <div className="space-y-3 py-4">
            <input
              type="file"
              ref={fileInputRef}
              accept="image/*"
              onChange={handleFileUpload}
              className="hidden"
            />
            <div
              onClick={() => fileInputRef.current?.click()}
              className="p-8 rounded-2xl border-2 border-dashed border-border-strong hover:border-emerald-500 bg-bg-elevated/40 text-center cursor-pointer transition-all space-y-2 group"
            >
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 text-emerald-500 flex items-center justify-center mx-auto group-hover:scale-105 transition-transform">
                <Upload className="w-6 h-6 stroke-[2]" />
              </div>
              <p className="font-bold text-xs text-text-primary">
                Click to upload bill photo or screenshot
              </p>
              <p className="text-[10px] text-text-muted">
                Supports PNG, JPG, JPEG from gallery or camera roll
              </p>
            </div>
          </div>
        )}

        {/* MODE 3: Manual Search */}
        {mode === 'manual' && (
          <div className="space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 text-text-muted absolute left-3 top-3" />
              <input
                type="text"
                value={manualSearchQuery}
                onChange={(e) => setManualSearchQuery(e.target.value)}
                placeholder="Search by Bill # (e.g. BILL-0001) or customer..."
                className="w-full glass-input rounded-xl pl-9 pr-3 py-2 text-xs text-text-primary"
                autoFocus
              />
            </div>

            <div className="max-h-56 overflow-y-auto space-y-1.5 pr-1">
              {filteredBills.length === 0 ? (
                <p className="text-center py-6 text-xs text-text-muted">
                  No matching bills found.
                </p>
              ) : (
                filteredBills.map((b) => (
                  <button
                    key={b.id}
                    onClick={() => onSelectBill(b)}
                    className="w-full p-2.5 rounded-xl bg-bg-elevated/50 hover:bg-bg-elevated border border-border-subtle flex items-center justify-between text-left transition-all gap-2"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <FileText className="w-4 h-4 text-emerald-500 shrink-0" />
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-text-primary truncate">
                          {b.billNumber} • {b.customerName}
                        </p>
                        <p className="text-[10px] text-text-secondary truncate">
                          {formatDate(b.billDate)} • {b.items.length} items
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-mono font-bold text-emerald-500 shrink-0">
                      {formatCurrency(b.grandTotal)}
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>
        )}

        {/* Scanned Result Banner */}
        {scannedResult && (
          <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center gap-2 text-xs text-emerald-500 font-bold">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span className="truncate">QR Code Detected! Loading bill details...</span>
          </div>
        )}

        {/* Demo Quick Test Button */}
        {bills.length > 0 && (
          <div className="pt-2 border-t border-border-subtle flex items-center justify-between">
            <span className="text-[11px] text-text-muted">Want to test right now?</span>
            <button
              onClick={() => {
                const sample = bills[0];
                handleDecodedData(`LEKHA:BILL:${sample.shopId}:${sample.id}:${sample.billNumber}:${sample.grandTotal}`);
              }}
              className="text-[11px] font-bold text-emerald-500 hover:text-emerald-400 flex items-center gap-1"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Simulate Scan ({bills[0].billNumber})</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
