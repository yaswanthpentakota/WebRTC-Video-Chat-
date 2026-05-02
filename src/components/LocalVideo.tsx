import React, { useEffect, useRef } from 'react';

interface LocalVideoProps {
  stream: MediaStream | null;
  isCameraOff: boolean;
}

export const LocalVideo: React.FC<LocalVideoProps> = ({ stream, isCameraOff }) => {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  return (
    <div className="fixed bottom-24 right-8 w-48 h-36 rounded-2xl overflow-hidden border-2 border-blue-500 shadow-2xl bg-slate-900 z-50 group transition-transform hover:scale-105">
      <video
        data-test-id="local-video"
        ref={videoRef}
        autoPlay
        muted
        playsInline
        className={`w-full h-full object-cover mirror ${isCameraOff ? 'hidden' : ''}`}
      />
      {isCameraOff && (
        <div className="w-full h-full flex items-center justify-center bg-slate-800 text-slate-500">
          <div className="text-center">
            <div className="w-12 h-12 rounded-full bg-slate-700 mx-auto mb-2 flex items-center justify-center">
               <span className="text-xl">👤</span>
            </div>
            <p className="text-[10px] font-bold uppercase tracking-wider">Camera Off</p>
          </div>
        </div>
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-2">
        <p className="text-[10px] text-white font-medium">You</p>
      </div>
      
      <style jsx>{`
        .mirror {
          transform: scaleX(-1);
        }
      `}</style>
    </div>
  );
};
