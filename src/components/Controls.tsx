import React from 'react';
import { Mic, MicOff, Video, VideoOff, PhoneOff } from 'lucide-react';

interface ControlsProps {
  onToggleMic: () => void;
  onToggleCamera: () => void;
  onHangup: () => void;
  isMicMuted: boolean;
  isCameraOff: boolean;
}

export const Controls: React.FC<ControlsProps> = ({
  onToggleMic,
  onToggleCamera,
  onHangup,
  isMicMuted,
  isCameraOff,
}) => {
  return (
    <div className="fixed bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-4 px-6 py-4 bg-slate-900/80 backdrop-blur-xl border border-slate-700/50 rounded-full shadow-[0_0_50px_-12px_rgba(0,0,0,0.5)] z-50">
      <ControlButton
        data-test-id="mute-mic-button"
        onClick={onToggleMic}
        active={!isMicMuted}
        icon={isMicMuted ? <MicOff size={24} /> : <Mic size={24} />}
        label={isMicMuted ? "Unmute" : "Mute"}
      />
      <ControlButton
        data-test-id="toggle-camera-button"
        onClick={onToggleCamera}
        active={!isCameraOff}
        icon={isCameraOff ? <VideoOff size={24} /> : <Video size={24} />}
        label={isCameraOff ? "Camera On" : "Camera Off"}
      />
      <div className="w-px h-8 bg-slate-700 mx-2" />
      <button
        data-test-id="hangup-button"
        onClick={onHangup}
        className="group relative flex items-center justify-center w-14 h-14 bg-red-600 hover:bg-red-500 rounded-full text-white transition-all duration-300 hover:scale-110 shadow-lg shadow-red-600/30 active:scale-95"
      >
        <PhoneOff size={24} />
        <span className="absolute -top-10 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap border border-slate-700">
          Hang Up
        </span>
      </button>
    </div>
  );
};

interface ControlButtonProps {
  onClick: () => void;
  active: boolean;
  icon: React.ReactNode;
  label: string;
  'data-test-id'?: string;
}

const ControlButton: React.FC<ControlButtonProps> = ({ onClick, active, icon, label, 'data-test-id': testId }) => (
  <button
    data-test-id={testId}
    onClick={onClick}
    className={`group relative flex items-center justify-center w-14 h-14 rounded-full transition-all duration-300 hover:scale-110 active:scale-95 ${
      active 
        ? 'bg-slate-800 text-slate-200 hover:bg-slate-700' 
        : 'bg-slate-700 text-red-400 hover:bg-slate-600'
    }`}
  >
    {icon}
    <span className="absolute -top-10 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap border border-slate-700">
      {label}
    </span>
  </button>
);
