import React, { useEffect, useRef, useState } from 'react';
import { Check, RotateCcw, X } from 'lucide-react';
import { t } from '../i18n/translations';
import { Language } from '../types/models';

interface SignaturePadModalProps {
  open: boolean;
  language: Language;
  onSave: (dataUrl: string) => void;
  onClose: () => void;
}

export const SignaturePadModal: React.FC<SignaturePadModalProps> = ({
  open,
  language,
  onSave,
  onClose,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const [hasStrokes, setHasStrokes] = useState(false);

  useEffect(() => {
    if (!open) return;
    setHasStrokes(false);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 4.5;
    ctx.strokeStyle = '#F8F7F3';
  }, [open]);

  if (!open) return null;

  const getPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    canvas.setPointerCapture(e.pointerId);
    drawingRef.current = true;
    const pt = getPoint(e);
    ctx.beginPath();
    ctx.moveTo(pt.x, pt.y);
    setHasStrokes(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const pt = getPoint(e);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
  };

  const handlePointerUp = () => {
    drawingRef.current = false;
  };

  const handleClear = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasStrokes(false);
  };

  const handleConfirm = () => {
    const canvas = canvasRef.current;
    if (!canvas || !hasStrokes) return;
    onSave(canvas.toDataURL('image/png'));
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-3xl bg-[#0B1424] border border-[#D6A64B]/60 p-5 space-y-4 text-[#F8F7F3] shadow-2xl">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-lg font-bold text-[#F4C65E]">
            {t(language, 'drawSignature')}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center text-[#C7CBD4] hover:bg-white/10"
            aria-label={t(language, 'cancel')}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="text-xs text-[#C7CBD4]">{t(language, 'signatureHint')}</p>

        <div className="rounded-2xl bg-[#061329] border border-[#D6A64B]/45 overflow-hidden touch-none">
          <canvas
            ref={canvasRef}
            width={640}
            height={240}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="w-full h-44 cursor-crosshair block"
          />
        </div>

        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleClear}
            className="min-h-[44px] px-4 rounded-xl border border-white/20 text-xs font-semibold text-[#F8F7F3] inline-flex items-center gap-1.5 hover:border-[#D6A64B]"
          >
            <RotateCcw className="h-4 w-4 text-[#D6A64B]" />
            <span>{t(language, 'clearSignature')}</span>
          </button>

          <button
            type="button"
            disabled={!hasStrokes}
            onClick={handleConfirm}
            className="min-h-[44px] px-5 rounded-xl bg-gradient-to-r from-[#F4C65E] to-[#D6A64B] text-[#061329] text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-45"
          >
            <Check className="h-4 w-4" />
            <span>{t(language, 'save')}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
