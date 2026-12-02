import React, { useState, useRef, useEffect } from 'react';
import {
  Zap,
  RotateCcw,
  Award,
  PackageCheck,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import { AppUser, PredictionLog, PredictionResult } from '../types';
import {
  runCalculationEngine,
  THESIS_MODELS,
} from '../services/predictionService';
import { addLog } from '../services/storageService';

interface PredictTabProps {
  currentUser: AppUser;
  logs: PredictionLog[];
  onRefreshLogs: () => void;
  onShowToast?: (msg: string) => void;
}

export const PredictTab: React.FC<PredictTabProps> = ({
  currentUser,
  logs,
  onRefreshLogs,
  onShowToast,
}) => {
  const [unit, setUnit] = useState<'kg' | 'g'>('kg');
  const [weightValue, setWeightValue] = useState<string>('5');
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PredictionResult | null>(() => {
    return runCalculationEngine(5000);
  });
  const [activeModelView, setActiveModelView] = useState<'champion' | 'compare'>('champion');
  const [isCalculating, setIsCalculating] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [highlightResult, setHighlightResult] = useState(false);

  const resultSectionRef = useRef<HTMLElement | null>(null);
  const calcTimerRef = useRef<number | null>(null);
  const highlightTimerRef = useRef<number | null>(null);
  const refreshTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (calcTimerRef.current !== null) window.clearTimeout(calcTimerRef.current);
      if (highlightTimerRef.current !== null) window.clearTimeout(highlightTimerRef.current);
      if (refreshTimerRef.current !== null) window.clearTimeout(refreshTimerRef.current);
    };
  }, []);

  const handleUnitToggle = (newUnit: 'kg' | 'g') => {
    if (newUnit === unit) return;
    const currentVal = parseFloat(weightValue);
    if (!isNaN(currentVal) && currentVal > 0) {
      if (newUnit === 'g') {
        setWeightValue((currentVal * 1000).toFixed(0));
      } else {
        setWeightValue((currentVal / 1000).toFixed(2));
      }
    }
    setUnit(newUnit);
  };

  const handleExecute = (customWeight?: number) => {
    if (isCalculating) return;
    setError(null);
    const rawVal = customWeight !== undefined ? customWeight : parseFloat(weightValue);

    if (isNaN(rawVal) || rawVal <= 0) {
      setError('Please enter a valid batch weight greater than zero.');
      return;
    }

    const weightG = unit === 'kg' ? rawVal * 1000 : rawVal;
    setIsCalculating(true);

    if (calcTimerRef.current !== null) window.clearTimeout(calcTimerRef.current);
    calcTimerRef.current = window.setTimeout(() => {
      const calc = runCalculationEngine(weightG);
      setResult(calc);
      setIsCalculating(false);

      const now = new Date();
      const dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
        now.getDate()
      ).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(
        now.getMinutes()
      ).padStart(2, '0')}`;

      const weightDisplay =
        weightG >= 1000
          ? `${(weightG / 1000).toFixed(2)} kg (${weightG.toFixed(0)}g)`
          : `${weightG.toFixed(0)} g`;

      const newLog: PredictionLog = {
        id: `log-${Date.now()}`,
        date: dateStr,
        user: currentUser.username,
        weightG,
        weight: weightDisplay,
        count: calc.count,
        slr: `${calc.slrTotalMl.toFixed(2)} ml`,
        slrMl: calc.slrTotalMl,
        poly: `${calc.polyTotalMl.toFixed(2)} ml`,
        polyMl: calc.polyTotalMl,
        rbf: `${calc.rbfTotalMl.toFixed(2)} ml`,
        rbfMl: calc.rbfTotalMl,
        primary: `${calc.primaryTotalMl.toFixed(2)} ml`,
        primaryMl: calc.primaryTotalMl,
      };

      addLog(newLog);
      onRefreshLogs();

      window.requestAnimationFrame(() => {
        resultSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });

      setHighlightResult(true);
      if (highlightTimerRef.current !== null) window.clearTimeout(highlightTimerRef.current);
      highlightTimerRef.current = window.setTimeout(() => {
        setHighlightResult(false);
      }, 1100);

      onShowToast?.(`Forecast ready: ${calc.primaryTotalMl.toFixed(2)} mL (saved to history).`);
    }, 260);
  };

  const handleRefresh = () => {
    if (isRefreshing) return;
    setIsRefreshing(true);
    onRefreshLogs();
    onShowToast?.('Harvest records updated.');
    if (refreshTimerRef.current !== null) window.clearTimeout(refreshTimerRef.current);
    refreshTimerRef.current = window.setTimeout(() => {
      setIsRefreshing(false);
    }, 350);
  };

  const quickPresets =
    unit === 'kg'
      ? [
          { label: '1 kg', val: 1 },
          { label: '5 kg', val: 5 },
          { label: '10 kg', val: 10 },
          { label: '25 kg', val: 25 },
          { label: '50 kg', val: 50 },
        ]
      : [
          { label: '10 g (1 sample)', val: 10 },
          { label: '15 g (1 sample)', val: 15 },
          { label: '500 g', val: 500 },
          { label: '1000 g', val: 1000 },
          { label: '5000 g', val: 5000 },
        ];

  const userRecentLogs = logs
    .filter((l) => currentUser.role === 'admin' || l.user === currentUser.username)
    .slice(0, 8);

  return (
    <div className="space-y-6 pb-12 max-w-5xl mx-auto">
      {/* 1. INPUT ESTIMATION CARD */}
      <section className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-6 sm:p-7">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-slate-100">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">
              Calamansi Batch Yield Estimator
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Enter total batch weight to estimate extracted juice yield.
            </p>
          </div>

          {/* Direct Weight Input Pill + Unit Toggle */}
          <div className="flex items-center gap-2.5 flex-wrap self-start sm:self-auto">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-bold">
              Direct Weight Input
            </span>

            {/* Unit Toggle */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-500">Unit:</span>
              <div className="flex bg-slate-100 p-0.5 rounded-xl border border-slate-200">
                <button
                  type="button"
                  onClick={() => handleUnitToggle('kg')}
                  className={`px-3 py-1 text-xs font-bold rounded-lg transition cursor-pointer ${
                    unit === 'kg'
                      ? 'bg-emerald-700 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  kg
                </button>
                <button
                  type="button"
                  onClick={() => handleUnitToggle('g')}
                  className={`px-3 py-1 text-xs font-bold rounded-lg transition cursor-pointer ${
                    unit === 'g'
                      ? 'bg-emerald-700 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  g
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-5 space-y-4">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
            Total Calamansi Batch Weight
          </label>
          <div className="relative flex items-center max-w-2xl">
            <input
              type="number"
              step="any"
              min="0.01"
              placeholder={unit === 'kg' ? 'e.g. 5' : 'e.g. 5000'}
              value={weightValue}
              onChange={(e) => {
                setWeightValue(e.target.value);
                setError(null);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleExecute();
              }}
              className="w-full text-2xl sm:text-3xl font-mono font-bold px-4 py-3 bg-slate-50 border-2 border-slate-200 rounded-2xl text-slate-900 focus:bg-white focus:outline-none focus:border-emerald-600 transition"
            />
            <span className="absolute right-4 font-mono font-bold text-slate-400 text-lg">
              {unit}
            </span>
          </div>

          {/* Quick Presets */}
          <div className="flex items-center gap-1.5 flex-wrap pt-1">
            <span className="text-xs font-medium text-slate-400 mr-1">Presets:</span>
            {quickPresets.map((p) => (
              <button
                key={p.label}
                type="button"
                disabled={isCalculating}
                onClick={() => {
                  setWeightValue(String(p.val));
                  handleExecute(p.val);
                }}
                className="px-3.5 py-1.5 bg-slate-100 hover:bg-emerald-50 hover:text-emerald-800 hover:border-emerald-300 disabled:opacity-60 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 transition cursor-pointer"
              >
                {p.label}
              </button>
            ))}
          </div>

          {error && (
            <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
              <span>{error}</span>
            </div>
          )}

          {/* Action Button */}
          <div className="pt-2">
            <button
              type="button"
              disabled={isCalculating}
              onClick={() => handleExecute()}
              className="w-full py-3.5 px-6 bg-emerald-700 hover:bg-emerald-800 active:bg-emerald-900 disabled:opacity-80 text-white font-bold rounded-2xl text-base shadow-sm hover:shadow transition flex items-center justify-center gap-2 cursor-pointer disabled:cursor-wait"
            >
              {isCalculating ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin text-amber-300" />
                  <span>Calculating yield...</span>
                </>
              ) : (
                <>
                  <Zap className="w-5 h-5 text-amber-300 fill-amber-300" />
                  <span>Calculate Batch Forecast</span>
                </>
              )}
            </button>
          </div>
        </div>
      </section>

      {/* 2. RESULTS & COMMERCIAL FORECAST */}
      {result && (
        <section
          ref={resultSectionRef}
          className={`bg-white rounded-2xl border shadow-xs p-6 sm:p-7 space-y-6 transition-all duration-300 ${
            highlightResult
              ? 'border-emerald-500 ring-2 ring-emerald-500/30'
              : 'border-slate-200/90'
          }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">
                Forecast Summary
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                {result.isSingleFruit
                  ? `Single-sample evaluation at W = ${result.repWeight} g`
                  : `Batch scaling using ${result.repWeight.toFixed(2)} g mean fruit weight`}
              </p>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-bold">
                {result.isSingleFruit ? 'Single-Sample Formula' : 'Batch Scaling'}
              </span>

              {/* View Toggle */}
              <div className="flex bg-slate-100 p-0.5 rounded-xl border border-slate-200 text-xs">
                <button
                  type="button"
                  onClick={() => setActiveModelView('champion')}
                  className={`px-2.5 py-1 rounded-lg font-bold transition cursor-pointer ${
                    activeModelView === 'champion'
                      ? 'bg-white shadow-xs text-emerald-800'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Primary Forecast
                </button>
                <button
                  type="button"
                  onClick={() => setActiveModelView('compare')}
                  className={`px-2.5 py-1 rounded-lg font-bold transition cursor-pointer ${
                    activeModelView === 'compare'
                      ? 'bg-white shadow-xs text-emerald-800'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Compare All 4 Models
                </button>
              </div>
            </div>
          </div>

          {/* Primary Model Output */}
          {activeModelView === 'champion' ? (
            <div className="bg-gradient-to-br from-slate-900 via-emerald-950 to-teal-900 text-white rounded-2xl p-5 sm:p-6 shadow-md">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/15">
                <div>
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-[11px] font-bold mb-2">
                    <Award className="w-3.5 h-3.5" />
                    <span>PRIMARY MODEL • {THESIS_MODELS.primary.name.toUpperCase()}</span>
                  </div>
                  <div className="text-3xl sm:text-4xl font-extrabold font-mono tracking-tight text-white">
                    {result.primaryTotalMl.toFixed(2)} mL
                  </div>
                  <div className="text-sm font-mono text-emerald-300 font-medium mt-1">
                    ~{(result.primaryTotalMl / 1000).toFixed(3)} L pure juice
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:text-right">
                  <div className="bg-white/10 backdrop-blur-xs p-3 rounded-xl border border-white/15">
                    <div className="text-[11px] text-emerald-200 font-medium">Est. Calamansi</div>
                    <div className="text-lg font-bold font-mono text-white mt-0.5">
                      {result.isSingleFruit ? '1 calamansi' : `~${result.count} pcs`}
                    </div>
                  </div>
                  <div className="bg-white/10 backdrop-blur-xs p-3 rounded-xl border border-white/15">
                    <div className="text-[11px] text-emerald-200 font-medium">Extraction Ratio</div>
                    <div className="text-lg font-bold font-mono text-emerald-300 mt-0.5">
                      {result.extractionRatioPercent}%
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300">
                <span>
                  Grouped 5-fold CV: R² = {THESIS_MODELS.primary.r2Percent.toFixed(2)}% • MAE = {THESIS_MODELS.primary.maeMl.toFixed(4)} mL
                </span>
                <span className="font-mono text-emerald-300 text-[11px]">
                  Weight-only estimate
                </span>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {[
                {
                  title: THESIS_MODELS.slr.name,
                  totalMl: result.slrTotalMl,
                  meta: THESIS_MODELS.slr,
                  cardClass: 'bg-slate-50 border-slate-200',
                },
                {
                  title: THESIS_MODELS.poly.name,
                  totalMl: result.polyTotalMl,
                  meta: THESIS_MODELS.poly,
                  cardClass: 'bg-slate-50 border-slate-200',
                },
                {
                  title: THESIS_MODELS.rbf.name,
                  totalMl: result.rbfTotalMl,
                  meta: THESIS_MODELS.rbf,
                  cardClass: 'bg-slate-50 border-slate-200',
                },
                {
                  title: THESIS_MODELS.primary.name,
                  totalMl: result.primaryTotalMl,
                  meta: THESIS_MODELS.primary,
                  cardClass: 'bg-emerald-50 border-emerald-300',
                },
              ].map((model) => (
                <div
                  key={model.title}
                  className={`rounded-2xl border p-5 flex flex-col justify-between ${model.cardClass}`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <h3 className="font-bold text-slate-900 text-sm">{model.title}</h3>
                      {model.meta.isChampion && (
                        <Award className="w-4 h-4 text-emerald-700 shrink-0" />
                      )}
                    </div>
                    <div className="text-2xl font-extrabold font-mono text-slate-800 tracking-tight">
                      {model.totalMl.toFixed(2)} mL
                    </div>
                    <div className="text-xs font-mono text-slate-500 mt-0.5">
                      ~{(model.totalMl / 1000).toFixed(3)} L
                    </div>
                  </div>
                  <div className="pt-3 border-t border-slate-200 space-y-1.5 text-xs text-slate-600 mt-4">
                    <div className="flex justify-between">
                      <span>Grouped CV R²:</span>
                      <span className="font-mono font-bold text-slate-800">
                        {model.meta.r2Percent.toFixed(2)}%
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>MAE:</span>
                      <span className="font-mono text-slate-700">
                        {model.meta.maeMl.toFixed(4)} mL
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>RMSE:</span>
                      <span className="font-mono text-slate-700">
                        {model.meta.rmseMl.toFixed(4)} mL
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Container Equivalent Estimates */}
          <div className="bg-slate-50 border border-slate-200/90 rounded-xl p-5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-3 flex items-center gap-1.5">
              <PackageCheck className="w-4 h-4 text-emerald-700" />
              <span>Estimated Bottle & Jug Equivalents</span>
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="bg-white p-3.5 rounded-xl border border-slate-200 text-center">
                <div className="text-xs text-slate-500 font-medium">330 mL Bottles</div>
                <div className="text-xl font-bold font-mono text-emerald-700 mt-1">
                  ~{result.bottles330}
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5">Small retail bottles</div>
              </div>

              <div className="bg-white p-3.5 rounded-xl border border-slate-200 text-center">
                <div className="text-xs text-slate-500 font-medium">500 mL Bottles</div>
                <div className="text-xl font-bold font-mono text-emerald-700 mt-1">
                  ~{result.bottles500}
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5">Standard bottles</div>
              </div>

              <div className="bg-white p-3.5 rounded-xl border border-slate-200 text-center">
                <div className="text-xs text-slate-500 font-medium">1.0 L Jugs</div>
                <div className="text-xl font-bold font-mono text-emerald-700 mt-1">
                  ~{result.bottles1000}
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5">Bulk harvest jugs</div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 3. RECENT HARVEST LOGS */}
      <section className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-6 sm:p-7">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div>
            <h3 className="text-lg font-extrabold text-slate-900 tracking-tight">
              Recent Batch Harvest Records
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Recent batch calculations logged in this session
            </p>
          </div>
          <button
            type="button"
            onClick={handleRefresh}
            className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition cursor-pointer"
            title="Refresh records"
          >
            <RotateCcw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-emerald-700' : ''}`} />
          </button>
        </div>

        <div className="overflow-x-auto mt-4">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50 border-y border-slate-200 text-slate-500 font-semibold uppercase tracking-wider">
                <th className="py-2.5 px-3">Date & Time</th>
                <th className="py-2.5 px-3">Batch Weight</th>
                <th className="py-2.5 px-3 font-mono">Est. Calamansi</th>
                <th className="py-2.5 px-3 font-mono">Simple Linear</th>
                <th className="py-2.5 px-3 font-mono">Poly (Degree 2)</th>
                <th className="py-2.5 px-3 font-mono">RBF SVR</th>
                <th className="py-2.5 px-3 font-mono text-emerald-700">Poly+ Ridge</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {userRecentLogs.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400">
                    No harvest predictions recorded yet.
                  </td>
                </tr>
              ) : (
                userRecentLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/80 transition">
                    <td className="py-3 px-3 font-mono text-slate-500">{log.date}</td>
                    <td className="py-3 px-3 font-bold text-slate-900">{log.weight}</td>
                    <td className="py-3 px-3 font-mono text-slate-700">
                      ~{log.count} calamansi
                    </td>
                    <td className="py-3 px-3 font-mono text-slate-600">{log.slr}</td>
                    <td className="py-3 px-3 font-mono text-slate-600">
                      {log.poly ?? log.polyMl?.toFixed(2) ?? '—'}
                    </td>
                    <td className="py-3 px-3 font-mono text-slate-600">
                      {log.rbf ?? log.rbfMl?.toFixed(2) ?? '—'}
                    </td>
                    <td className="py-3 px-3 font-mono font-bold text-emerald-700">
                      {log.primary ?? log.cbPoly ?? '—'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
