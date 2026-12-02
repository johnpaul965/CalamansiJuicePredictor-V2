import React, { useState } from 'react';
import { Zap, Clock, LogOut } from 'lucide-react';
import { AppUser, PredictionLog } from '../types';
import { PredictTab } from './PredictTab';
import { HistoryTab } from './HistoryTab';
import { ConfirmModal } from './Modals';

interface UserScaffoldProps {
  currentUser: AppUser;
  logs: PredictionLog[];
  onRefreshLogs: () => void;
  onClearLogs: () => void;
  onSignOut: () => void;
  onShowToast: (msg: string) => void;
}

export const UserScaffold: React.FC<UserScaffoldProps> = ({
  currentUser,
  logs,
  onRefreshLogs,
  onClearLogs,
  onSignOut,
  onShowToast,
}) => {
  const [activeTab, setActiveTab] = useState<'predict' | 'history'>('predict');
  const [showSignOutConfirm, setShowSignOutConfirm] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Flutter-style AppBar */}
      <header className="bg-emerald-800 text-white shadow-sm sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-3.5 sm:px-6 min-h-16 py-2.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-emerald-700/80 border border-emerald-600/80 flex items-center justify-center text-lg shadow-2xs shrink-0">
              🍋
            </div>
            <div className="min-w-0">
              <div className="font-extrabold text-sm sm:text-base leading-tight tracking-tight truncate">
                Calamansi Yield Predictor
              </div>
              <div className="text-[11px] text-emerald-200 font-medium truncate">
                <span className="sm:hidden">Leyte Normal University</span>
                <span className="hidden sm:inline">Leyte Normal University • Tacloban City Study</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="flex items-center gap-2 bg-emerald-900/60 py-1.5 px-3 rounded-full border border-emerald-700/60">
              <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
              <span className="text-[11px] sm:text-xs font-bold text-white max-w-[96px] sm:max-w-none truncate">
                {currentUser.username}
              </span>
              <span className="hidden sm:inline text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-700/80 text-emerald-100">
                {currentUser.role}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setShowSignOutConfirm(true)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 sm:px-3 text-emerald-100 hover:text-white hover:bg-emerald-700/70 rounded-xl transition cursor-pointer shrink-0 text-xs font-semibold"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      {/* Navigation Tabs Bar */}
      <nav className="bg-white border-b border-slate-200 sticky top-16 z-20 shadow-2xs">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex gap-1 sm:gap-3 overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveTab('predict')}
            className={`py-3.5 px-3 sm:px-4 font-bold text-xs sm:text-sm border-b-2 flex items-center gap-2 transition whitespace-nowrap cursor-pointer ${
              activeTab === 'predict'
                ? 'border-emerald-700 text-emerald-800'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            <Zap className="w-4 h-4" />
            <span>Predict</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('history')}
            className={`py-3.5 px-3 sm:px-4 font-bold text-xs sm:text-sm border-b-2 flex items-center gap-2 transition whitespace-nowrap cursor-pointer ${
              activeTab === 'history'
                ? 'border-emerald-700 text-emerald-800'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>Harvest History</span>
          </button>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="flex-1 max-w-6xl w-full mx-auto p-4 sm:p-6 mt-2">
        {activeTab === 'predict' && (
          <PredictTab
            currentUser={currentUser}
            logs={logs}
            onRefreshLogs={onRefreshLogs}
            onShowToast={onShowToast}
          />
        )}
        {activeTab === 'history' && (
          <HistoryTab
            currentUser={currentUser}
            logs={logs}
            onClearLogs={onClearLogs}
            onShowToast={onShowToast}
          />
        )}
      </main>

      <ConfirmModal
        isOpen={showSignOutConfirm}
        title="Sign Out of Session?"
        message="Are you sure you want to sign out of your account?"
        confirmLabel="Sign Out"
        confirmVariant="primary"
        onConfirm={() => {
          setShowSignOutConfirm(false);
          onSignOut();
        }}
        onCancel={() => setShowSignOutConfirm(false)}
      />
    </div>
  );
};
