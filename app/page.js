"use client";
import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, Volume2, Timer, Moon, Stars, Coffee, Music, CloudRain, Sparkles } from 'lucide-react';

export default function SantaraSleepApp() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [activeTimer, setActiveTimer] = useState(null);
  const [timeLeft, setTimeLeft] = useState(0);
  
  // 1. State untuk lagu yang sedang aktif
  const [currentTrack, setCurrentTrack] = useState({
    name: "Musik Meditasi",
    src: "/audio/Musik Meditasi Tidur.mp3",
    icon: <Music size={18} />
  });

  const audioRef = useRef(null);

  // 2. Daftar lagu (Pastikan file MP3 ada di folder public/audio/)
  const playlist = [
    { 
      name: "Meditasi", 
      src: "/audio/Musik Meditasi Tidur.mp3", 
      icon: <Music size={18} /> 
    },
    { 
      name: "Suara Hujan", 
      src: "/audio/Hujan.mp3", 
      icon: <CloudRain size={18} /> 
    },
    { 
      name: "Musik Tenang", 
      src: "/audio/HujanMusik.mp3", 
      icon: <Sparkles size={18} /> 
    },
  ];

  // Fungsi Play/Pause
  const togglePlay = () => {
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }
    setIsPlaying(!isPlaying);
  };

  // Fungsi Ganti Lagu
  const handleTrackChange = (track) => {
    setCurrentTrack(track);
    setIsPlaying(false);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.load(); // Penting untuk memuat file audio baru
    }
  };

  // Sinkronisasi volume
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  // Logika Sleep Timer
  useEffect(() => {
    let interval = null;
    if (activeTimer !== null && isPlaying) {
      if (timeLeft === 0) setTimeLeft(activeTimer * 60);

      interval = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(interval);
            setIsPlaying(false);
            audioRef.current.pause();
            setActiveTimer(null);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [activeTimer, isPlaying, timeLeft]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <div className="min-h-screen bg-[#020617] text-slate-200 flex flex-col items-center justify-between p-6 font-sans">
      
      {/* HEADER */}
      <header className="w-full max-w-md flex justify-between items-center mt-4">
        <div className="flex items-center gap-2">
          <div className="bg-indigo-600 p-2 rounded-lg">
            <Moon size={20} className="text-white" />
          </div>
          <span className="font-bold text-xl tracking-tight bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
            SANTARA
          </span>
        </div>
        <div className="text-[10px] bg-slate-800 px-3 py-1 rounded-full text-slate-400 tracking-widest uppercase">
          NFC Ritual
        </div>
      </header>

      {/* MAIN VISUAL */}
      <main className="flex-1 flex flex-col items-center justify-center w-full max-w-md gap-10">
        <div className="relative">
          <div className={`absolute inset-0 bg-indigo-500/20 blur-[80px] rounded-full transition-opacity duration-1000 ${isPlaying ? 'opacity-100' : 'opacity-0'}`}></div>
          
          <div className="relative w-60 h-60 rounded-full border border-slate-800 flex items-center justify-center bg-slate-900/30 backdrop-blur-md shadow-2xl">
            <button 
              onClick={togglePlay}
              className="w-32 h-32 bg-indigo-600 hover:bg-indigo-500 rounded-full flex items-center justify-center shadow-[0_0_40px_rgba(79,70,229,0.4)] transition-all transform active:scale-90"
            >
              {isPlaying ? <Pause size={48} className="fill-white" /> : <Play size={48} className="fill-white translate-x-1" />}
            </button>
          </div>
        </div>

        <div className="text-center space-y-2">
          <h2 className="text-2xl font-medium">{currentTrack.name}</h2>
          <p className="text-indigo-400 text-sm font-mono tracking-wider">
            {activeTimer ? `Berhenti dalam ${formatTime(timeLeft)}` : `"Waktunya mengistirahatkan pikiran..."`}
          </p>
        </div>

        {/* PILIHAN LAGU (PLAYLIST) */}
        <div className="w-full grid grid-cols-3 gap-3">
          {playlist.map((track) => (
            <button
              key={track.name}
              onClick={() => handleTrackChange(track)}
              className={`flex flex-col items-center gap-2 p-3 rounded-2xl border transition-all ${currentTrack.name === track.name ? 'bg-indigo-600/20 border-indigo-500 text-white shadow-lg shadow-indigo-500/10' : 'bg-slate-900/40 border-slate-800 text-slate-500 hover:border-slate-700'}`}
            >
              {track.icon}
              <span className="text-[10px] font-semibold">{track.name}</span>
            </button>
          ))}
        </div>

        {/* VOLUME & TIMER */}
        <div className="w-full space-y-6 bg-slate-900/40 p-6 rounded-[2rem] border border-slate-800/50 backdrop-blur-sm">
          <div className="flex items-center gap-4">
            <Volume2 size={20} className="text-slate-500" />
            <input 
              type="range" min="0" max="1" step="0.01" value={volume}
              onChange={(e) => setVolume(parseFloat(e.target.value))}
              className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
            />
          </div>

          <div className="flex justify-between items-center">
            <div className="flex gap-2">
              {[15, 30, 45].map((time) => (
                <button 
                  key={time}
                  onClick={() => { setActiveTimer(time); setTimeLeft(time * 60); }}
                  className={`w-11 h-11 rounded-full text-xs font-bold border transition-all ${activeTimer === time ? 'bg-white text-black border-white shadow-lg' : 'border-slate-800 text-slate-400 hover:border-slate-600'}`}
                >
                  {time}m
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2 text-slate-500">
              <Timer size={16} />
              <span className="text-[10px] uppercase tracking-[0.2em] font-bold">Timer</span>
            </div>
          </div>
        </div>
      </main>

      {/* FOOTER */}
      <footer className="w-full max-w-md pb-4">
        <div className="bg-slate-900/50 border border-slate-800/50 p-4 rounded-2xl flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Stars size={18} className="text-indigo-400" />
            <div>
              <p className="text-[10px] text-slate-500 uppercase tracking-wider">Device Status</p>
              <p className="text-xs font-semibold text-emerald-400 flex items-center gap-1">
                <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse"></span>
                Ritual Connected via NFC
              </p>
            </div>
          </div>
          {activeTimer && (
            <button onClick={() => {setActiveTimer(null); setTimeLeft(0);}} className="text-[10px] text-red-400 font-bold border-b border-red-400/30">
              BATALKAN TIMER
            </button>
          )}
        </div>
      </footer>

      {/* Tag Audio Dinamis */}
      <audio ref={audioRef} loop src={currentTrack.src} />
    </div>
  );
}