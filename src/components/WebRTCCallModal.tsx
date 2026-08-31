import React, { useState, useEffect } from 'react';
import { Mic, MicOff, Video, VideoOff, PhoneOff, Monitor, ShieldCheck } from 'lucide-react';
import { User } from '../types';

interface WebRTCCallModalProps {
  recipient: User;
  callType: 'voice' | 'video';
  onEndCall: () => void;
}

export const WebRTCCallModal: React.FC<WebRTCCallModalProps> = ({
  recipient,
  callType,
  onEndCall,
}) => {
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(callType === 'voice');
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [secondsElapsed, setSecondsElapsed] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsElapsed((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="relative w-full max-w-2xl h-[80vh] bg-slate-900 border border-slate-700 rounded-3xl overflow-hidden shadow-xl flex flex-col justify-between text-white">
        {/* Top Header */}
        <div className="absolute top-0 inset-x-0 p-4 z-20 bg-gradient-to-b from-slate-950/90 to-transparent flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs font-bold tracking-widest uppercase text-slate-200">
              Nexus WebRTC Call
            </span>
          </div>

          <div className="flex items-center gap-2 text-xs font-mono font-semibold bg-slate-800/80 px-3 py-1 rounded-full border border-slate-700">
            <span>{formatTime(secondsElapsed)}</span>
          </div>
        </div>

        {/* Video / Voice Display Container */}
        <div className="w-full h-full bg-slate-950 relative flex items-center justify-center overflow-hidden">
          {/* Main Remote View */}
          {!isVideoOff ? (
            <div className="relative w-full h-full bg-slate-900">
              <img
                src={recipient.coverPhoto || recipient.avatar}
                alt={recipient.displayName}
                className="w-full h-full object-cover filter blur-sm opacity-30"
              />
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
                <img
                  src={recipient.avatar}
                  alt={recipient.displayName}
                  className="w-28 h-28 rounded-full border-4 border-indigo-500 object-cover shadow-xl animate-pulse"
                />
                <h3 className="text-xl font-bold text-white">{recipient.displayName}</h3>
                <span className="text-xs text-indigo-400 font-medium">
                  {callType === 'video' ? 'Connected HD Video' : 'Connected Audio'}
                </span>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center gap-4 text-center">
              <img
                src={recipient.avatar}
                alt={recipient.displayName}
                className="w-32 h-32 rounded-full border-4 border-indigo-500 object-cover shadow-xl"
              />
              <div>
                <h3 className="text-2xl font-bold text-white">{recipient.displayName}</h3>
                <p className="text-xs text-slate-400 mt-1">Encrypted Peer-to-Peer Voice Stream</p>
              </div>
            </div>
          )}

          {/* PIP Local Camera Preview */}
          {callType === 'video' && !isVideoOff && (
            <div className="absolute bottom-20 right-4 w-32 h-44 bg-slate-800 border-2 border-indigo-500/80 rounded-2xl overflow-hidden shadow-xl z-20">
              <img
                src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80"
                alt="Local user"
                className="w-full h-full object-cover"
              />
              <span className="absolute bottom-1 left-2 text-[9px] text-white font-bold bg-slate-900/80 px-1 rounded">
                You
              </span>
            </div>
          )}
        </div>

        {/* Controls Bar */}
        <div className="p-4 bg-slate-900 border-t border-slate-800 flex items-center justify-center gap-4 z-20">
          <button
            onClick={() => setIsMuted(!isMuted)}
            className={`p-3.5 rounded-2xl font-semibold transition-all ${
              isMuted ? 'bg-rose-600 text-white' : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
            }`}
          >
            {isMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </button>

          <button
            onClick={() => setIsVideoOff(!isVideoOff)}
            className={`p-3.5 rounded-2xl font-semibold transition-all ${
              isVideoOff ? 'bg-rose-600 text-white' : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
            }`}
          >
            {isVideoOff ? <VideoOff className="w-5 h-5" /> : <Video className="w-5 h-5" />}
          </button>

          <button
            onClick={() => setIsScreenSharing(!isScreenSharing)}
            className={`p-3.5 rounded-2xl font-semibold transition-all ${
              isScreenSharing ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
            }`}
          >
            <Monitor className="w-5 h-5" />
          </button>

          <button
            onClick={onEndCall}
            className="p-3.5 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white font-bold shadow-xs transition-transform active:scale-95"
          >
            <PhoneOff className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};
