import React, { useRef, useState } from 'react';
import { Move } from 'lucide-react';

interface TouchControlsProps {
  onJoystick: (dx: number, dy: number) => void;
}

/**
 * Dynamic mobile touch control (<768px):
 * Floating joystick appears wherever the thumb touches in the lower-left zone
 * (shows a faint dashed hint ring when idle).
 */
export const TouchControls: React.FC<TouchControlsProps> = ({ onJoystick }) => {
  const activeIdRef = useRef<number | null>(null);
  const [origin, setOrigin] = useState<{ x: number; y: number } | null>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });

  const MAX_R = 40;

  const updateStick = (clientX: number, clientY: number, base: { x: number; y: number }) => {
    let dx = clientX - base.x;
    let dy = clientY - base.y;
    const dist = Math.hypot(dx, dy);
    if (dist > MAX_R) {
      dx = (dx / dist) * MAX_R;
      dy = (dy / dist) * MAX_R;
    }
    setKnob({ x: dx, y: dy });
    onJoystick(dx / MAX_R, dy / MAX_R);
  };

  const releaseStick = () => {
    activeIdRef.current = null;
    setOrigin(null);
    setKnob({ x: 0, y: 0 });
    onJoystick(0, 0);
  };

  return (
    <div className="pointer-events-none fixed inset-0 z-30 md:hidden">
      {/* Dynamic floating joystick touch zone (bottom-left) */}
      <div
        onPointerDown={(e) => {
          if (activeIdRef.current !== null) return;
          activeIdRef.current = e.pointerId;
          e.currentTarget.setPointerCapture(e.pointerId);
          const nextOrigin = { x: e.clientX, y: e.clientY };
          setOrigin(nextOrigin);
          setKnob({ x: 0, y: 0 });
          onJoystick(0, 0);
        }}
        onPointerMove={(e) => {
          if (activeIdRef.current !== e.pointerId || !origin) return;
          updateStick(e.clientX, e.clientY, origin);
        }}
        onPointerUp={releaseStick}
        onPointerCancel={releaseStick}
        className="pointer-events-auto fixed bottom-0 left-0 h-[44dvh] w-[58vw] touch-none"
        aria-label="Movement joystick area"
      >
        {/* Faint idle hint ring when player is not touching */}
        {!origin && (
          <div
            className="pointer-events-none fixed flex h-16 w-16 items-center justify-center rounded-full border-2 border-dashed border-[#593b29]/45 bg-[#fffbf2]/30"
            style={{
              left: 'max(20px, env(safe-area-inset-left))',
              bottom: 'max(36px, env(safe-area-inset-bottom))',
            }}
          >
            <Move className="h-6 w-6 text-[#593b29]/45" />
          </div>
        )}
      </div>

      {/* Active floating joystick drawn right at thumb origin */}
      {origin && (
        <div
          className="pointer-events-none fixed h-24 w-24 -translate-x-1/2 -translate-y-1/2 rounded-full border-[2.5px] border-[#593b29]/85 bg-[#fffbf2]/70 shadow-[0_3px_0_rgba(89,59,41,0.3)]"
          style={{ left: origin.x, top: origin.y }}
        >
          <div
            className="absolute top-1/2 left-1/2 h-11 w-11 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#593b29] bg-[#ffca5f]"
            style={{ transform: `translate(calc(-50% + ${knob.x}px), calc(-50% + ${knob.y}px))` }}
          />
        </div>
      )}
    </div>
  );
};
