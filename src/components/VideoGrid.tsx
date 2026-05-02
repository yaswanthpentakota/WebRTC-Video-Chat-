import React from 'react';

interface PeerConnection {
  socketId: string;
  stream?: MediaStream;
}

interface VideoGridProps {
  peers: PeerConnection[];
}

export const VideoGrid: React.FC<VideoGridProps> = ({ peers }) => {
  return (
    <div 
      data-test-id="remote-video-container"
      className={`grid gap-4 w-full h-full p-4 transition-all duration-500 ${
        peers.length === 0 ? 'grid-cols-1' :
        peers.length === 1 ? 'grid-cols-1' :
        peers.length === 2 ? 'grid-cols-2' :
        'grid-cols-2' // For 3 or 4 peers, 2 columns works best
      }`}
    >
      {peers.map((peer) => (
        <div 
          key={peer.socketId}
          className="relative rounded-2xl overflow-hidden bg-slate-800 border border-slate-700 shadow-2xl group animate-in fade-in zoom-in duration-500"
        >
          <RemoteVideo stream={peer.stream} />
          <div className="absolute bottom-4 left-4 bg-black/60 backdrop-blur-md px-3 py-1 rounded-full text-xs text-white border border-white/10 opacity-0 group-hover:opacity-100 transition-opacity">
            Peer {peer.socketId.slice(0, 4)}
          </div>
        </div>
      ))}
      {peers.length === 0 && (
        <div className="flex flex-col items-center justify-center text-slate-500 space-y-4">
          <div className="w-16 h-16 rounded-full bg-slate-800 flex items-center justify-center animate-pulse">
             <div className="w-8 h-8 rounded-full bg-slate-700" />
          </div>
          <p className="text-lg font-medium animate-pulse">Waiting for others to join...</p>
        </div>
      )}
    </div>
  );
};

const RemoteVideo: React.FC<{ stream?: MediaStream }> = ({ stream }) => {
  const videoRef = React.useRef<HTMLVideoElement>(null);

  React.useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  return (
    <video
      ref={videoRef}
      autoPlay
      playsInline
      className="w-full h-full object-cover bg-slate-900"
    />
  );
};
