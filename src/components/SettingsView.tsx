import React, { useState, useEffect } from 'react';
import {
  Shield,
  Lock,
  Bell,
  Moon,
  Sun,
  Eye,
  Trash2,
  KeyRound,
  Database,
  CheckCircle2,
} from 'lucide-react';
import { User } from '../types';

interface SettingsViewProps {
  currentUser: User;
  onToggle2FA: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  currentUser,
  onToggle2FA,
}) => {
  const [isPrivate, setIsPrivate] = useState(currentUser.isPrivate);
  const [hideLikes, setHideLikes] = useState(true);
  const [darkMode, setDarkMode] = useState(() => {
    return document.documentElement.classList.contains('dark') || localStorage.getItem('theme') === 'dark';
  });
  const [twoFactor, setTwoFactor] = useState(currentUser.twoFactorEnabled);
  const [savedSuccess, setSavedSuccess] = useState(false);

  useEffect(() => {
    if (document.documentElement.classList.contains('dark')) {
      setDarkMode(true);
    }
  }, []);

  const handleToggleTheme = () => {
    const nextState = !darkMode;
    setDarkMode(nextState);
    if (nextState) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  };

  const handleSave = () => {
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div className="w-full bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-6">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div>
          <h2 className="text-base font-bold text-slate-900">Settings & Security</h2>
          <p className="text-xs text-slate-500">Manage account, privacy, 2FA, and preferences</p>
        </div>
        {savedSuccess && (
          <span className="text-xs text-emerald-700 font-bold flex items-center gap-1 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-xl">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Saved!
          </span>
        )}
      </div>

      {/* Account Info */}
      <div className="space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-600 flex items-center gap-2">
          <KeyRound className="w-4 h-4" /> Account & Authentication
        </h3>

        <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3.5 space-y-3 text-xs">
          <div className="flex items-center justify-between">
            <div>
              <span className="font-bold text-slate-900 block">Username</span>
              <span className="text-slate-500">@{currentUser.username}</span>
            </div>
            <span className="text-slate-400 font-mono">ID: {currentUser.id}</span>
          </div>

          <div className="flex items-center justify-between border-t border-slate-200/60 pt-2.5">
            <div>
              <span className="font-bold text-slate-900 block">Email Address</span>
              <span className="text-slate-500">{currentUser.email}</span>
            </div>
            <span className="text-emerald-600 text-[11px] font-bold">Verified</span>
          </div>

          {/* 2FA Toggle */}
          <div className="flex items-center justify-between border-t border-slate-200/60 pt-2.5">
            <div>
              <span className="font-bold text-slate-900 block">Two-Factor Authentication (2FA)</span>
              <span className="text-slate-500 text-[11px]">
                Require OTP / Authenticator App verification on login
              </span>
            </div>
            <button
              onClick={() => {
                setTwoFactor(!twoFactor);
                onToggle2FA();
              }}
              className={`px-3 py-1.5 rounded-xl font-bold text-xs transition-colors ${
                twoFactor
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-200 text-slate-600 hover:bg-slate-300'
              }`}
            >
              {twoFactor ? 'Enabled' : 'Disabled'}
            </button>
          </div>
        </div>
      </div>

      {/* Privacy Settings */}
      <div className="space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-600 flex items-center gap-2">
          <Lock className="w-4 h-4" /> Privacy Controls
        </h3>

        <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3.5 space-y-3 text-xs">
          <div className="flex items-center justify-between">
            <div>
              <span className="font-bold text-slate-900 block">Private Account</span>
              <span className="text-slate-500 text-[11px]">Only approved followers can see your posts and stories</span>
            </div>
            <input
              type="checkbox"
              checked={isPrivate}
              onChange={(e) => setIsPrivate(e.target.checked)}
              className="accent-indigo-600 w-4 h-4 cursor-pointer"
            />
          </div>

          <div className="flex items-center justify-between border-t border-slate-200/60 pt-2.5">
            <div>
              <span className="font-bold text-slate-900 block">Hide Likes & View Counts</span>
              <span className="text-slate-500 text-[11px]">Hide total likes on your posts from public viewers</span>
            </div>
            <input
              type="checkbox"
              checked={hideLikes}
              onChange={(e) => setHideLikes(e.target.checked)}
              className="accent-indigo-600 w-4 h-4 cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* Appearance */}
      <div className="space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 flex items-center gap-2">
          {darkMode ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />} Theme & Appearance
        </h3>

        <div className="bg-slate-50 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80 rounded-xl p-3.5 flex items-center justify-between text-xs">
          <div>
            <span className="font-bold text-slate-900 dark:text-white block">
              {darkMode ? 'Dark Mode' : 'Light Mode'}
            </span>
            <span className="text-slate-500 dark:text-slate-400 text-[11px]">
              {darkMode
                ? 'Dark interface enabled with sleek slate-900 canvas'
                : 'Clean light background with high density contrast typography'}
            </span>
          </div>
          <button
            type="button"
            onClick={handleToggleTheme}
            className={`px-4 py-2 rounded-xl font-bold flex items-center gap-2 transition-all active:scale-95 shadow-xs ${
              darkMode
                ? 'bg-indigo-600 hover:bg-indigo-500 text-white border border-indigo-400/40'
                : 'bg-slate-200 hover:bg-slate-300 text-slate-800 border border-slate-300'
            }`}
          >
            {darkMode ? (
              <>
                <Moon className="w-4 h-4 text-amber-300" />
                <span>Dark Mode (Active)</span>
              </>
            ) : (
              <>
                <Sun className="w-4 h-4 text-amber-500" />
                <span>Light Mode (Active)</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Actions */}
      <div className="pt-2 flex items-center justify-between border-t border-slate-200">
        <button
          onClick={() => alert('Cache cleared!')}
          className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl border border-slate-200 flex items-center gap-1.5"
        >
          <Database className="w-4 h-4" /> Clear Cache
        </button>

        <button
          onClick={handleSave}
          className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-xs"
        >
          Save All Settings
        </button>
      </div>
    </div>
  );
};
