"use client";
import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, Volume2, Timer, Moon, Stars, Music, CloudRain, Sparkles, Sun, Bell, BellOff, Clock } from 'lucide-react';

export default function SantaraSleepApp() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [activeTimer, setActiveTimer] = useState(null);
  const [timeLeft, setTimeLeft] = useState(0);
  const [dimmer, setDimmer] = useState(0);

  // --- STATE BARU: ALARM ---
  const [alarmTime, setAlarmTime] = useState("06:00"); // Default jam 6 pagi
  const [isAlarmActive, setIsAlarmActive] = useState(false);
  const [isAlarmRinging, setIsAlarmRinging] = useState(false);

  const audioRef = useRef(null);
  const alarmAudioRef = useRef(null);
  const dimmerTimeoutRef = useRef(null);

  const playlist = [
    { name: "Meditasi", src: "/audio/Musik Meditasi Tidur.mp3", icon: <Music size={18} /> },
    { name: "Suara Hujan", src: "/audio/Hujan.mp3", icon: <CloudRain size={18} /> },
    { name: "Musik Tenang", src: "/audio/HujanMusik.mp3", icon: <Sparkles size={18} /> },
  ];

  const [currentTrack, setCurrentTrack] = useState(playlist[0]);

  // --- LOGIKA PENGECEKAN ALARM ---
  useEffect(() => {
    const checkAlarm = setInterval(() => {
      if (isAlarmActive && !isAlarmRinging) {
        const now = new Date();
        const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
        
        if (currentTime === alarmTime) {
          setIsAlarmRinging(true);
          setDimmer(0); // Layar otomatis terang saat bangun
          if (alarmAudioRef.current) {
            alarmAudioRef.current.play();
          }
        }
      }
    }, 1000); // Cek setiap detik

    return () => clearInterval(checkAlarm);
  }, [isAlarmActive, alarmTime, isAlarmRinging]);

  const stopAlarm = () => {
    setIsAlarmRinging(false);
    setIsAlarmActive(false);
    if (alarmAudioRef.current) {
      alarmAudioRef.current.pause();
      alarmAudioRef.current.currentTime = 0;
    }
  };

  // --- INTEGRASI MEDIA SESSION (NOTIFIKASI) ---
  useEffect(() => {
    if ('mediaSession' in navigator && audioRef.current) {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: currentTrack.name,
        artist: 'Santara Sleep Ritual',
        album: 'NFC Automation',
        artwork: [{ src: 'https://images.unsplash.com/photo-1445226193234-f4adff189958?w=512&h=512&fit=crop', sizes: '512x512', type: 'image/jpeg' }]
      });

      navigator.mediaSession.setActionHandler('play', () => { audioRef.current.play(); setIsPlaying(true); });
      navigator.mediaSession.setActionHandler('pause', () => { audioRef.current.pause(); setIsPlaying(false); setDimmer(0); });
    }
  }, [currentTrack]);

  // --- LOGIKA DIMMER OTOMATIS ---
  useEffect(() => {
    if (isPlaying) {
      dimmerTimeoutRef.current = setTimeout(() => {
        setDimmer(0.9);
      }, 10000);
    } else {
      clearTimeout(dimmerTimeoutRef.current);
    }
    return () => clearTimeout(dimmerTimeoutRef.current);
  }, [isPlaying]);

  const togglePlay = () => {
    if (isPlaying) {
      audioRef.current.pause();
      setDimmer(0);
    } else {
      audioRef.current.play();
    }
    setIsPlaying(!isPlaying);
  };

  const handleTrackChange = (track) => {
    setCurrentTrack(track);
    setIsPlaying(false);
    setDimmer(0);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.load();
    }
  };

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume;
  }, [volume]);

  // --- LOGIKA TIMER TIDUR ---
  useEffect(() => {
    let interval = null;
    if (activeTimer !== null && isPlaying) {
      if (timeLeft === 0) setTimeLeft(activeTimer * 60);
      interval = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(interval);
            audioRef.current.pause();
            setIsPlaying(false);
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
    <div className="min-h-screen bg-[#020617] text-slate-200 flex flex-col items-center justify-between p-6 font-sans overflow-hidden">
      
      {/* SCREEN DIMMER OVERLAY */}
      <div 
        className="fixed inset-0 pointer-events-none transition-colors duration-[3000ms] z-[9999]" 
        style={{ backgroundColor: `rgba(0, 0, 0, ${dimmer})` }}
      />

      {/* TAMPILAN ALARM BERBUNYI */}
      {isAlarmRinging && (
        <div className="fixed inset-0 z-[10000] bg-indigo-900 flex flex-col items-center justify-center p-8 animate-in fade-in duration-500">
          <div className="bg-white/10 p-8 rounded-full mb-8 animate-bounce">
            <Bell size={80} className="text-white" />
          </div>
          <h2 className="text-4xl font-black text-white mb-2">BANGUN, SANTARA!</h2>
          <p className="text-indigo-200 text-xl mb-12">Waktu menunjukkan {alarmTime}</p>
          <button 
            onClick={stopAlarm}
            className="w-full max-w-xs py-6 bg-white text-indigo-900 text-xl font-bold rounded-3xl shadow-2xl active:scale-95 transition-transform"
          >
            MATIKAN
          </button>
        </div>
      )}

      {/* HEADER */}
      <header className="w-full max-w-md flex justify-between items-center mt-4 z-10">
        <div className="flex items-center gap-2">
          <div className="bg-indigo-600 p-2 rounded-lg"><Moon size={20} className="text-white" /></div>
          <span className="font-bold text-xl tracking-tight bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">SANTARA</span>
        </div>
        <div className="text-[10px] bg-slate-800 px-3 py-1 rounded-full text-slate-400 tracking-widest uppercase">NFC Ritual</div>
      </header>

      {/* MAIN CONTENT */}
      <main className="flex-1 flex flex-col items-center justify-center w-full max-w-md gap-6 z-10">
        
        {/* PLAY BUTTON */}
        <div className="relative mb-4">
          <div className={`absolute inset-0 bg-indigo-500/20 blur-[80px] rounded-full transition-opacity duration-1000 ${isPlaying ? 'opacity-100' : 'opacity-0'}`}></div>
          <div className="relative w-52 h-52 rounded-full border border-slate-800 flex items-center justify-center bg-slate-900/30 backdrop-blur-md">
            <button 
              onClick={togglePlay}
              className="w-28 h-28 bg-indigo-600 rounded-full flex items-center justify-center shadow-2xl transition-all transform active:scale-90"
            >
              {isPlaying ? <Pause size={40} className="fill-white" /> : <Play size={40} className="fill-white translate-x-1" />}
            </button>
          </div>
        </div>

        {/* ALARM SELECTOR SECTION */}
        <div className="w-full bg-slate-900/40 border border-slate-800/50 p-4 rounded-3xl backdrop-blur-sm">
          <div className="flex items-center justify-between mb-3 px-1">
            <div className="flex items-center gap-2 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
              <Clock size={14} /> Alarm Bangun
            </div>
            {isAlarmActive && <span className="text-[10px] text-emerald-400 font-bold animate-pulse">AKTIF</span>}
          </div>
          <div className="flex items-center gap-3">
            <input 
              type="time" 
              value={alarmTime}
              onChange={(e) => setAlarmTime(e.target.value)}
              className="flex-1 bg-slate-800 border-none rounded-2xl px-4 py-3 text-2xl font-mono text-white outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <button 
              onClick={() => setIsAlarmActive(!isAlarmActive)}
              className={`p-4 rounded-2xl transition-all ${isAlarmActive ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/40' : 'bg-slate-800 text-slate-500'}`}
            >
              {isAlarmActive ? <Bell size={24} /> : <BellOff size={24} />}
            </button>
          </div>
        </div>

        {/* PLAYLIST */}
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

        {/* CONTROLS (Volume & Timer) */}
        <div className="w-full space-y-5 bg-slate-900/40 p-6 rounded-[2rem] border border-slate-800/50 backdrop-blur-sm">
          <div className="flex items-center gap-4">
            <Volume2 size={20} className="text-slate-500" />
            <input type="range" min="0" max="1" step="0.01" value={volume} onChange={(e) => setVolume(parseFloat(e.target.value))} className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500" />
          </div>

          <div className="flex justify-between items-center border-t border-slate-800/50 pt-4">
            <div className="flex gap-2">
              {[15, 30, 45].map((time) => (
                <button 
                  key={time}
                  onClick={() => { setActiveTimer(time); setTimeLeft(time * 60); }}
                  className={`w-10 h-10 rounded-full text-xs font-bold border transition-all ${activeTimer === time ? 'bg-white text-black' : 'border-slate-800 text-slate-400'}`}
                >
                  {time}m
                </button>
              ))}
            </div>
            <div className="text-[10px] font-mono text-indigo-400">
              {activeTimer ? formatTime(timeLeft) : <Timer size={16} />}
            </div>
          </div>
        </div>
      </main>

      {/* FOOTER */}
      <footer className="w-full max-w-md pb-4 z-10">
        <div className="bg-slate-900/50 border border-slate-800/50 p-4 rounded-2xl flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Stars size={18} className="text-indigo-400" />
            <p className="text-xs font-semibold text-emerald-400 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse"></span>
              Santara Active
            </p>
          </div>
          {dimmer > 0 && (
             <button onClick={() => setDimmer(0)} className="text-[10px] text-indigo-300 font-bold uppercase">Terangkan Layar</button>
          )}
        </div>
      </footer>

      {/* AUDIO ELEMENTS */}
      <audio ref={audioRef} loop src={currentTrack.src} />
      <audio ref={alarmAudioRef} loop src="/audio/alaram_musik.mp3" />
    </div>
  );
}