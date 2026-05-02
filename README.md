# NexusCall - Multi-Peer WebRTC Video Chat

NexusCall is a robust, premium multi-peer video chat application built with Next.js, TypeScript, and WebRTC. It features a custom signaling server using Socket.io and implements a mesh topology for seamless peer-to-peer communication.

## Features

- **Multi-Peer Video/Audio**: Support for up to 4 participants in a fully connected mesh network.
- **Real-Time Chat**: Integrated text chat panel for instant messaging during calls.
- **In-Call Controls**: Mute microphone, toggle camera, and graceful hangup.
- **Dynamic Rooms**: Unique room IDs (UUIDs) for isolated sessions.
- **Responsive UI**: Premium dark-mode design with fluid layouts and animations.
- **Containerized**: Fully Dockerized for easy deployment and scalability.

## Architecture

### Signaling Server
The application uses a custom Next.js server (`server.ts`) that initializes a `socket.io` instance. This server handles:
- Room management (`join-room`).
- WebRTC signaling (`offer`, `answer`, `ice-candidate`).
- Message broadcasting for chat.
- Disconnection cleanup notifications.

### WebRTC Logic
The client-side logic is encapsulated in the `useWebRTC` hook:
- **Mesh Topology**: Every participant establishes a direct `RTCPeerConnection` with every other participant.
- **Offer/Answer Flow**: Newcomers initiate offers to all existing peers in the room.
- **Trickle ICE**: ICE candidates are exchanged in real-time as they are discovered.
- **Resource Cleanup**: Explicitly closing connections and stopping media tracks on exit.

### UI/UX
- **Tailwind CSS**: Modern, utility-first styling.
- **Lucide React**: Premium iconography.
- **Glassmorphism**: Translucent UI elements with backdrop filters.

## Getting Started

### Prerequisites
- Docker & Docker Compose
- Node.js (for local development)

### Setup

1. **Clone the repository**:
   ```bash
   git clone <repository-url>
   cd webchat
   ```

2. **Configure Environment**:
   Copy `.env.example` to `.env` (already provided in the repository).

3. **Run with Docker**:
   ```bash
   docker-compose up --build
   ```
   The app will be available at `http://localhost:3000`.

4. **Local Development**:
   ```bash
   npm install
   npm run dev
   ```

## Environment Variables

- `PORT`: The port the server runs on (default: 3000).
- `NEXT_PUBLIC_STUN_SERVER`: STUN server for NAT traversal (default: `stun:stun.l.google.com:19302`).

## Scalability Considerations
This application uses a **Mesh Topology**. While ideal for small groups (up to 4-5 people), it becomes resource-intensive as the number of participants grows (N(N-1) connections). For larger scales, integrating an SFU (Selective Forwarding Unit) or MCU (Multi-point Control Unit) would be recommended.

## License
MIT
