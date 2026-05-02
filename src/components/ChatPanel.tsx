import React, { useState, useEffect, useRef } from 'react';
import { Socket } from 'socket.io-client';
import { Send } from 'lucide-react';

interface Message {
  sender: string;
  message: string;
  timestamp: number;
}

interface ChatPanelProps {
  socket: Socket | null;
  roomId: string;
}

export const ChatPanel: React.FC<ChatPanelProps> = ({ socket, roomId }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!socket) return;

    const handleMessage = (payload: Message) => {
      setMessages(prev => [...prev, payload]);
    };

    socket.on('chat-message', handleMessage);
    return () => {
      socket.off('chat-message', handleMessage);
    };
  }, [socket]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const sendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !socket) return;

    const payload = {
      roomId,
      message: input,
      sender: socket.id || 'Anonymous',
      timestamp: Date.now(),
    };

    socket.emit('chat-message', payload);
    setInput('');
  };

  return (
    <div className="flex flex-col h-full bg-slate-900 border-l border-slate-700 w-80 shadow-xl overflow-hidden">
      <div className="p-4 border-b border-slate-700 bg-slate-800/50">
        <h2 className="text-lg font-semibold text-white">Chat</h2>
      </div>
      
      <div 
        data-test-id="chat-log"
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar"
      >
        {messages.map((msg, idx) => (
          <div 
            key={idx} 
            data-test-id="chat-message"
            className={`flex flex-col ${msg.sender === socket?.id ? 'items-end' : 'items-start'}`}
          >
            <div className={`max-w-[85%] rounded-2xl px-4 py-2 text-sm ${
              msg.sender === socket?.id 
                ? 'bg-blue-600 text-white rounded-br-none' 
                : 'bg-slate-800 text-slate-200 rounded-bl-none border border-slate-700'
            }`}>
              <p className="font-bold text-xs mb-1 opacity-70">
                {msg.sender === socket?.id ? 'You' : `Peer ${msg.sender.slice(0, 4)}`}
              </p>
              <p className="break-words">{msg.message}</p>
            </div>
          </div>
        ))}
        {messages.length === 0 && (
          <div className="flex items-center justify-center h-full text-slate-500 italic text-sm">
            No messages yet. Say hi!
          </div>
        )}
      </div>

      <form onSubmit={sendMessage} className="p-4 bg-slate-800/50 border-t border-slate-700">
        <div className="flex gap-2">
          <input
            data-test-id="chat-input"
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type a message..."
            className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder-slate-500 transition-all"
          />
          <button
            data-test-id="chat-submit"
            type="submit"
            disabled={!input.trim()}
            className="bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:hover:bg-blue-600 p-2 rounded-lg transition-colors shadow-lg shadow-blue-500/20"
          >
            <Send size={18} className="text-white" />
          </button>
        </div>
      </form>
    </div>
  );
};
