import { useEffect, useRef, useState, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';

const ICE_SERVERS = {
  iceServers: [
    {
      urls: process.env.NEXT_PUBLIC_STUN_SERVER || 'stun:stun.l.google.com:19302',
    },
  ],
};

interface PeerConnection {
  socketId: string;
  connection: RTCPeerConnection;
  stream?: MediaStream;
}

export const useWebRTC = (roomId: string, localStream: MediaStream | null) => {
  const [remotePeers, setRemotePeers] = useState<PeerConnection[]>([]);
  const [status, setStatus] = useState<'waiting' | 'connecting' | 'connected'>('waiting');
  const socketRef = useRef<Socket | null>(null);
  const peersRef = useRef<Map<string, RTCPeerConnection>>(new Map());

  const createPeerConnection = useCallback((targetSocketId: string, isInitiator: boolean) => {
    const pc = new RTCPeerConnection(ICE_SERVERS);

    pc.onicecandidate = (event) => {
      if (event.candidate && socketRef.current) {
        socketRef.current.emit('ice-candidate', {
          target: targetSocketId,
          candidate: event.candidate,
          caller: socketRef.current.id,
        });
      }
    };

    pc.ontrack = (event) => {
      setRemotePeers(prev => {
        const existing = prev.find(p => p.socketId === targetSocketId);
        if (existing) {
          return prev.map(p => p.socketId === targetSocketId ? { ...p, stream: event.streams[0] } : p);
        }
        return [...prev, { socketId: targetSocketId, connection: pc, stream: event.streams[0] }];
      });
      setStatus('connected');
    };

    pc.onconnectionstatechange = () => {
      if (pc.connectionState === 'connected') {
        setStatus('connected');
      } else if (pc.connectionState === 'connecting') {
        setStatus('connecting');
      } else if (pc.connectionState === 'disconnected' || pc.connectionState === 'failed' || pc.connectionState === 'closed') {
        // Cleanup will be handled by user-left or manual hangup
      }
    };

    if (localStream) {
      localStream.getTracks().forEach(track => {
        pc.addTrack(track, localStream);
      });
    }

    peersRef.current.set(targetSocketId, pc);
    return pc;
  }, [localStream]);

  useEffect(() => {
    if (!roomId || !localStream) return;

    const socket = io();
    socketRef.current = socket;

    socket.on('connect', () => {
      console.log('Connected to signaling server');
      socket.emit('join-room', roomId);
    });

    socket.on('all-users', async (users: string[]) => {
      console.log('Existing users:', users);
      for (const socketId of users) {
        const pc = createPeerConnection(socketId, true);
        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);
        socket.emit('offer', { target: socketId, caller: socket.id, sdp: offer });
      }
      if (users.length === 0) setStatus('waiting');
    });

    socket.on('user-joined', (socketId: string) => {
      console.log('User joined:', socketId);
      setStatus('connecting');
      // We don't create the PC here yet, we wait for the offer if they are the initiator
      // Or if we want to be proactive, we can. But usually the newcomer initiates to existing.
      // Actually, in mesh, the new user initiates connections to all existing users.
      // So existing users just wait for offers.
    });

    socket.on('offer', async (payload: { caller: string, sdp: RTCSessionDescriptionInit }) => {
      console.log('Received offer from:', payload.caller);
      const pc = createPeerConnection(payload.caller, false);
      await pc.setRemoteDescription(new RTCSessionDescription(payload.sdp));
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      socket.emit('answer', { target: payload.caller, caller: socket.id, sdp: answer });
    });

    socket.on('answer', async (payload: { caller: string, sdp: RTCSessionDescriptionInit }) => {
      console.log('Received answer from:', payload.caller);
      const pc = peersRef.current.get(payload.caller);
      if (pc) {
        await pc.setRemoteDescription(new RTCSessionDescription(payload.sdp));
      }
    });

    socket.on('ice-candidate', async (payload: { caller: string, candidate: RTCIceCandidateInit }) => {
      const pc = peersRef.current.get(payload.caller);
      if (pc) {
        await pc.addIceCandidate(new RTCIceCandidate(payload.candidate));
      }
    });

    socket.on('user-left', (socketId: string) => {
      console.log('User left:', socketId);
      const pc = peersRef.current.get(socketId);
      if (pc) {
        pc.close();
        peersRef.current.delete(socketId);
      }
      setRemotePeers(prev => prev.filter(p => p.socketId !== socketId));
      if (peersRef.current.size === 0) setStatus('waiting');
    });

    return () => {
      socket.disconnect();
      peersRef.current.forEach(pc => pc.close());
      peersRef.current.clear();
    };
  }, [roomId, localStream, createPeerConnection]);

  const hangup = useCallback(() => {
    if (socketRef.current) {
      socketRef.current.disconnect();
    }
    peersRef.current.forEach(pc => pc.close());
    peersRef.current.clear();
    setRemotePeers([]);
    setStatus('waiting');
  }, []);

  return { remotePeers, status, socket: socketRef.current, hangup };
};
