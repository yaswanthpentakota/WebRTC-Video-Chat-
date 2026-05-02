'use client';

import React, { useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useMedia } from '@/hooks/useMedia';
import { useWebRTC } from '@/hooks/useWebRTC';
import { VideoGrid } from '@/components/VideoGrid';
import { LocalVideo } from '@/components/LocalVideo';
import { Controls } from '@/components/Controls';
import { ChatPanel } from '@/components/ChatPanel';
import { ShieldCheck, Users, Signal } from 'lucide-react';

export default function RoomPage() {
  const { roomId } = useParams() as { roomId: string };
  const router = useRouter();
  const { 
    localStream, 
    startLocalStream, 
    toggleMic, 
    toggleCamera, 
    stopStream,
    isMicMuted,
    isCameraOff 
  } = useMedia();
  
  const { 
    remotePeers, 
    status, 
    socket, 
    hangup 
  } = useWebRTC(roomId, localStream);

  useEffect(() => {
    startLocalStream();
    return () => {
      stopStream();
    };
  }, [startLocalStream, stopStream]);

  const handleHangup = () => {
    hangup();
    stopStream();
    router.push('/');
  };

  return (
    <div className="flex h-screen w-full bg-slate-950 text-white overflow-hidden font-sans">
      {/* Main Content Area */}
      <div className="flex-1 flex flex-col relative">
        {/* Header/Status Bar */}
        <header className="absolute top-0 left-0 right-0 p-6 flex justify-between items-center z-10 pointer-events-none">
          <div className="flex items-center gap-3 bg-slate-900/60 backdrop-blur-md px-4 py-2 rounded-2xl border border-white/5 pointer-events-auto">
            <div className="flex -space-x-2">
              <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center ring-2 ring-slate-900">
                <Users size={14} />
              </div>
              <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center ring-2 ring-slate-900 text-[10px] font-bold">
                {remotePeers.length + 1}
              </div>
            </div>
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Room ID</p>
              <p className="text-sm font-mono text-blue-400">{roomId.slice(0, 8)}...</p>
            </div>
          </div>

          <div className="flex items-center gap-2 bg-slate-900/60 backdrop-blur-md px-4 py-2 rounded-2xl border border-white/5 pointer-events-auto">
            <StatusIndicator status={status} />
          </div>
        </header>

        {/* Video Area */}
        <main className="flex-1 flex items-center justify-center pt-24 pb-32">
          <VideoGrid peers={remotePeers} />
        </main>

        {/* Floating Local Video */}
        <LocalVideo stream={localStream} isCameraOff={isCameraOff} />

        {/* Controls Overlay */}
        <Controls
          onToggleMic={toggleMic}
          onToggleCamera={toggleCamera}
          onHangup={handleHangup}
          isMicMuted={isMicMuted}
          isCameraOff={isCameraOff}
        />
      </div>

      {/* Side Chat Panel */}
      <ChatPanel socket={socket} roomId={roomId} />

      {/* Decorative background effects */}
      <div className="fixed inset-0 pointer-events-none opacity-20">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600/30 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-600/30 blur-[120px] rounded-full" />
      </div>
    </div>
  );
}

const StatusIndicator: React.FC<{ status: 'waiting' | 'connecting' | 'connected' }> = ({ status }) => {
  switch (status) {
    case 'waiting':
      return (
        <div data-test-id="status-waiting" className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
          <span className="text-sm font-medium text-amber-500">Waiting for peers...</span>
        </div>
      );
    case 'connecting':
      return (
        <div data-test-id="status-connecting" className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-blue-500 animate-bounce" />
          <span className="text-sm font-medium text-blue-500">Connecting...</span>
        </div>
      );
    case 'connected':
      return (
        <div data-test-id="status-connected" className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-emerald-500" />
          <span className="text-sm font-medium text-emerald-500">Connected</span>
        </div>
      );
  }
};
