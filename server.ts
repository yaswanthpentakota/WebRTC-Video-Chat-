import { createServer } from 'http';
import { parse } from 'url';
import next from 'next';
import { Server } from 'socket.io';

const dev = process.env.NODE_ENV !== 'production';
const app = next({ dev });
const handle = app.getRequestHandler();
const port = process.env.PORT || 3000;

app.prepare().then(() => {
  const httpServer = createServer((req, res) => {
    const parsedUrl = parse(req.url!, true);
    handle(req, res, parsedUrl);
  });

  const io = new Server(httpServer, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"]
    }
  });

  io.on('connection', (socket) => {
    console.log('A user connected:', socket.id);

    socket.on('join-room', (roomId: string) => {
      socket.join(roomId);
      console.log(`User ${socket.id} joined room ${roomId}`);
      
      // Notify others in the room that a new user joined
      socket.to(roomId).emit('user-joined', socket.id);
      
      // Get all current users in the room
      const clients = io.sockets.adapter.rooms.get(roomId);
      const users = clients ? Array.from(clients) : [];
      
      // Send the list of existing users to the new user
      socket.emit('all-users', users.filter(id => id !== socket.id));
    });

    socket.on('offer', (payload: { target: string, caller: string, sdp: RTCSessionDescriptionInit }) => {
      io.to(payload.target).emit('offer', payload);
    });

    socket.on('answer', (payload: { target: string, caller: string, sdp: RTCSessionDescriptionInit }) => {
      io.to(payload.target).emit('answer', payload);
    });

    socket.on('ice-candidate', (payload: { target: string, candidate: RTCIceCandidateInit, caller: string }) => {
      io.to(payload.target).emit('ice-candidate', payload);
    });

    socket.on('chat-message', (payload: { roomId: string, message: string, sender: string }) => {
      io.to(payload.roomId).emit('chat-message', payload);
    });

    socket.on('disconnecting', () => {
      const rooms = Array.from(socket.rooms);
      rooms.forEach(roomId => {
        if (roomId !== socket.id) {
          socket.to(roomId).emit('user-left', socket.id);
        }
      });
    });

    socket.on('disconnect', () => {
      console.log('User disconnected:', socket.id);
    });
  });

  httpServer.listen(port, () => {
    console.log(`> Ready on http://localhost:${port}`);
  });
});
