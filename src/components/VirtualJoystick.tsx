import React, { useRef, useState } from 'react';
import { Wind, Zap } from 'lucide-react';

interface VirtualJoystickProps {
  onMove: (x: number, y: number) => void;
  onSprint: (active: boolean) => void;
  onSlide: () => void;
}

export const VirtualJoystick: React.FC<VirtualJoystickProps> = ({ onMove, onSprint, onSlide }) => {
  const baseRef = useRef<HTMLDivElement | null>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const activeId = useRef<number | null>(null);

  const handleTouch = (clientX: number, clientY: number) => {
    const el = baseRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxR = rect.width * 0.36;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }
    setKnob({ x: dx, y: dy });
    onMove(dx / maxR, dy / maxR);
  };

  return (
    <div className="fixed bottom-4 left-4 right-4 flex items-end justify-between pointer-events-none z-20 md:hidden">
      {/* Joystick pad */}
      <div
        ref={baseRef}
        className="relative w-28 h-28 rounded-full bg-[#fff4e4]/65 border-[3px] border-[#35203b] pointer-events-auto touch-none flex items-center justify-center"
        onPointerDown={(e) => {
          activeId.current = e.pointerId;
          e.currentTarget.setPointerCapture(e.pointerId);
          handleTouch(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => {
          if (activeId.current !== e.pointerId) return;
          handleTouch(e.clientX, e.clientY);
        }}
        onPointerUp={() => {
          activeId.current = null;
          setKnob({ x: 0, y: 0 });
          onMove(0, 0);
        }}
        onPointerCancel={() => {
          activeId.current = null;
          setKnob({ x: 0, y: 0 });
          onMove(0, 0);
        }}
        aria-label="Move Class Rep joystick"
      >
        <div
          className="w-12 h-12 rounded-full bg-[#ffbe3d] border-[3px] border-[#35203b] shadow-[0_3px_0_#35203b]"
          style={{ transform: `translate(${knob.x}px, ${knob.y}px)` }}
        />
      </div>

      {/* Slide + Hold to Sprint buttons */}
      <div className="flex items-end gap-2 pointer-events-auto">
        <button
          type="button"
          onPointerDown={(e) => {
            e.preventDefault();
            onSlide();
          }}
          className="w-14 h-14 rounded-full bg-[#38bdf8] border-[3px] border-[#35203b] shadow-[0_4px_0_#35203b] touch-none flex flex-col items-center justify-center text-[#0f172a] active:translate-y-1"
          aria-label="Slide tackle"
        >
          <Wind className="w-5 h-5" />
          <span className="text-[9px] font-bold leading-none">SLIDE</span>
        </button>

        <button
          type="button"
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            onSprint(true);
          }}
          onPointerUp={() => onSprint(false)}
          onPointerCancel={() => onSprint(false)}
          className="w-16 h-16 rounded-full bg-[#ffbe3d] border-[3px] border-[#35203b] shadow-[0_4px_0_#35203b] touch-none flex flex-col items-center justify-center text-[#311b36] active:translate-y-1"
          aria-label="Hold to sprint"
        >
          <Zap className="w-6 h-6 fill-current" />
          <span className="text-[10px] font-bold leading-none">RUN</span>
        </button>
      </div>
    </div>
  );
};
