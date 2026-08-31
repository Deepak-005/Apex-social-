import React, { useState, useEffect } from 'react';
import { WifiOff, Wifi, RefreshCw, CheckCircle2, Clock, Zap, AlertCircle, ChevronDown, ChevronUp } from 'lucide-react';

export interface QueuedAction {
  id: string;
  type: 'like_post' | 'save_post' | 'share_post' | 'delete_post' | 'create_post' | 'send_comment' | 'send_chat' | 'like_reel' | 'follow_user' | 'custom';
  description: string;
  timestamp: number;
  payload: any;
}

interface OfflineStatusBarProps {
  queuedActions: QueuedAction[];
  onSyncQueue: () => Promise<void>;
  onClearQueue?: () => void;
  isSyncing?: boolean;
}

export const OfflineStatusBar: React.FC<OfflineStatusBarProps> = ({
  queuedActions,
  onSyncQueue,
  onClearQueue,
  isSyncing = false,
}) => {
  const [isOnline, setIsOnline] = useState<boolean>(typeof navigator !== 'undefined' ? navigator.onLine : true);
  const [showRestoredBanner, setShowRestoredBanner] = useState<boolean>(false);
  const [showDetails, setShowDetails] = useState<boolean>(false);
  const [lastSyncCount, setLastSyncCount] = useState<number>(0);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      setShowRestoredBanner(true);
      // Auto sync when connection is restored
      if (queuedActions.length > 0) {
        setLastSyncCount(queuedActions.length);
        onSyncQueue();
      }
      const timer = setTimeout(() => {
        setShowRestoredBanner(false);
      }, 4000);
      return () => clearTimeout(timer);
    };

    const handleOffline = () => {
      setIsOnline(false);
      setShowRestoredBanner(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [queuedActions, onSyncQueue]);

  // Don't render anything if online and no restored banner and no pending sync
  if (isOnline && !showRestoredBanner && !isSyncing) {
    return null;
  }

  return (
    <div className="w-full z-50 sticky top-0 left-0 right-0 shadow-md transition-all duration-300">
      {/* Offline Mode Banner */}
      {!isOnline && (
        <div className="bg-slate-900 border-b border-slate-800 text-slate-100 px-3 py-2 sm:px-4 text-xs font-medium flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-amber-500"></span>
            </span>
            <WifiOff className="w-4 h-4 text-amber-400 shrink-0" />
            <span className="font-semibold text-amber-300">Offline Mode</span>
            <span className="hidden sm:inline text-slate-300 border-l border-slate-700 pl-2.5">
              Interactions are saved locally & queued for auto-sync.
            </span>
          </div>

          <div className="flex items-center gap-2">
            {queuedActions.length > 0 && (
              <button
                type="button"
                onClick={() => setShowDetails(!showDetails)}
                className="flex items-center gap-1 bg-amber-500/20 text-amber-300 hover:bg-amber-500/30 px-2 py-0.5 rounded-full text-[11px] font-bold border border-amber-500/30 transition-colors"
              >
                <Clock className="w-3 h-3" />
                <span>{queuedActions.length} queued</span>
                {showDetails ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
              </button>
            )}

            <button
              type="button"
              onClick={() => onSyncQueue()}
              disabled={isSyncing}
              className="flex items-center gap-1 bg-indigo-600 hover:bg-indigo-500 text-white px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`w-3 h-3 ${isSyncing ? 'animate-spin' : ''}`} />
              <span>{isSyncing ? 'Syncing...' : 'Retry Connection'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Online Restored & Syncing Banner */}
      {isOnline && (showRestoredBanner || isSyncing) && (
        <div className="bg-emerald-950 border-b border-emerald-800 text-emerald-100 px-3 py-2 sm:px-4 text-xs font-medium flex items-center justify-between gap-2 animate-in fade-in slide-in-from-top-1 duration-200">
          <div className="flex items-center gap-2">
            {isSyncing ? (
              <RefreshCw className="w-4 h-4 text-emerald-400 animate-spin shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            )}
            <span className="font-semibold text-emerald-300">
              {isSyncing
                ? `Back Online! Syncing ${queuedActions.length || lastSyncCount} queued action(s)...`
                : `Connection Restored — All ${lastSyncCount || ''} queued actions synced successfully!`}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setShowRestoredBanner(false)}
            className="text-emerald-400 hover:text-emerald-200 text-[11px] font-bold px-2 py-0.5"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Details Dropdown Drawer for Queued Actions */}
      {!isOnline && showDetails && queuedActions.length > 0 && (
        <div className="bg-slate-950 border-b border-slate-800 p-3 text-slate-300 max-h-48 overflow-y-auto text-xs space-y-1.5 shadow-inner">
          <div className="flex items-center justify-between font-bold text-slate-400 text-[11px] uppercase tracking-wider mb-1">
            <span>Pending Offline Actions Queue</span>
            {onClearQueue && (
              <button
                type="button"
                onClick={onClearQueue}
                className="text-rose-400 hover:text-rose-300 normal-case font-normal text-[11px]"
              >
                Clear Queue
              </button>
            )}
          </div>
          {queuedActions.map((act) => (
            <div key={act.id} className="flex items-center justify-between bg-slate-900/80 p-2 rounded border border-slate-800/80">
              <div className="flex items-center gap-2">
                <Zap className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span className="font-medium text-slate-200">{act.description}</span>
              </div>
              <span className="text-[10px] text-slate-500 font-mono">
                {new Date(act.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
