'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { v4 as uuidv4 } from 'uuid';
import { Video, Plus, ArrowRight, Shield, Zap, Globe } from 'lucide-react';

export default function Home() {
  const [roomId, setRoomId] = useState('');
  const router = useRouter();

  const createRoom = () => {
    const id = uuidv4();
    router.push(`/room/${id}`);
  };

  const joinRoom = (e: React.FormEvent) => {
    e.preventDefault();
    if (roomId.trim()) {
      router.push(`/room/${roomId.trim()}`);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col font-sans overflow-hidden">
      {/* Background Decorative Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-blue-600/20 blur-[150px] rounded-full" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] bg-indigo-600/20 blur-[150px] rounded-full" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full opacity-10">
          <div className="w-full h-full bg-[radial-gradient(#2d3748_1px,transparent_1px)] [background-size:40px_40px]" />
        </div>
      </div>

      {/* Navigation */}
      <nav className="relative z-10 p-8 flex justify-between items-center max-w-7xl mx-auto w-full">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/30">
            <Video size={20} className="text-white" />
          </div>
          <span className="text-xl font-bold tracking-tight">NexusCall</span>
        </div>
        <div className="hidden md:flex gap-8 text-sm font-medium text-slate-400">
          <a href="#" className="hover:text-white transition-colors">Features</a>
          <a href="#" className="hover:text-white transition-colors">Privacy</a>
          <a href="#" className="hover:text-white transition-colors">Security</a>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-6 text-center max-w-4xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-bold uppercase tracking-widest mb-8 animate-in fade-in slide-in-from-bottom-4 duration-1000">
          <Zap size={12} />
          <span>Next-Gen WebRTC Platform</span>
        </div>
        
        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-6 bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent animate-in fade-in slide-in-from-bottom-6 duration-1000 delay-200">
          Seamless Connection, <br /> Anywhere in the World.
        </h1>
        
        <p className="text-lg md:text-xl text-slate-400 mb-12 max-w-2xl animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-300">
          Experience crystal-clear multi-peer video calls with real-time chat, end-to-end security, and zero lag. No plugins, no installs—just pure performance.
        </p>

        <div className="flex flex-col md:flex-row gap-6 w-full max-w-md animate-in fade-in slide-in-from-bottom-10 duration-1000 delay-500">
          <button
            onClick={createRoom}
            className="flex-1 group relative flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 px-8 py-4 rounded-2xl font-bold text-white transition-all shadow-xl shadow-blue-600/20 active:scale-95"
          >
            <Plus size={20} />
            <span>Create New Room</span>
            <ArrowRight size={16} className="absolute right-4 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
          </button>
          
          <form onSubmit={joinRoom} className="flex-1 relative">
            <input
              type="text"
              value={roomId}
              onChange={(e) => setRoomId(e.target.value)}
              placeholder="Enter Room ID"
              className="w-full bg-slate-900 border border-slate-800 focus:border-blue-500/50 focus:ring-4 focus:ring-blue-500/10 rounded-2xl px-6 py-4 text-white outline-none transition-all placeholder:text-slate-600"
            />
            <button
              type="submit"
              className="absolute right-2 top-2 bottom-2 bg-slate-800 hover:bg-slate-700 px-4 rounded-xl transition-colors"
            >
              <ArrowRight size={18} className="text-slate-400" />
            </button>
          </form>
        </div>

        {/* Feature Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-24 w-full text-left animate-in fade-in duration-1000 delay-700">
          <FeatureCard 
            icon={<Shield className="text-blue-400" />} 
            title="Privacy First" 
            desc="Direct peer-to-peer connections mean your data never touches our servers." 
          />
          <FeatureCard 
            icon={<Zap className="text-amber-400" />} 
            title="Ultra Low Latency" 
            desc="Optimized WebRTC stack for real-time interaction without noticeable delay." 
          />
          <FeatureCard 
            icon={<Globe className="text-emerald-400" />} 
            title="Browser Native" 
            desc="Works instantly on any modern browser without downloading any software." 
          />
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 p-12 text-center text-slate-500 text-sm">
        <p>&copy; 2026 NexusCall. Built with Next.js, TypeScript & WebRTC.</p>
      </footer>
    </div>
  );
}

const FeatureCard = ({ icon, title, desc }: { icon: React.ReactNode, title: string, desc: string }) => (
  <div className="p-6 rounded-3xl bg-slate-900/50 border border-slate-800 backdrop-blur-sm hover:border-slate-700 transition-colors">
    <div className="w-12 h-12 rounded-2xl bg-slate-800 flex items-center justify-center mb-4 shadow-inner">
      {icon}
    </div>
    <h3 className="text-lg font-bold mb-2 text-white">{title}</h3>
    <p className="text-sm text-slate-400 leading-relaxed">{desc}</p>
  </div>
);
