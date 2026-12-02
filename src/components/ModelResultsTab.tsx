import React, { useState, useRef, useEffect } from 'react';
import {
  Award,
  ShieldCheck,
  ArrowLeft,
  Binary,
  Copy,
  Check,
} from 'lucide-react';
import {
  THESIS_MODELS,
  RESEARCH_METADATA,
} from '../services/predictionService';

interface ModelResultsTabProps {
  onBackToPredict?: () => void;
  onShowToast?: (msg: string) => void;
}

export const ModelResultsTab: React.FC<ModelResultsTabProps> = ({
  onBackToPredict,
  onShowToast,
}) => {
  const [copiedModel, setCopiedModel] = useState<string | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const handleCopyFormula = async (name: string, formula: string) => {
    try {
      await navigator.clipboard.writeText(formula);
      setCopiedModel(name);
      onShowToast?.(`Copied ${name} formula.`);
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopiedModel(null), 1500);
    } catch {
      onShowToast?.('Unable to copy formula in this browser.');
    }
  };

  const modelsList = [
    THESIS_MODELS.slr,
    THESIS_MODELS.poly,
    THESIS_MODELS.rbf,
    THESIS_MODELS.primary,
  ];

  return (
    <div className="space-y-6 pb-12 max-w-5xl mx-auto">
      {/* Portal Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
        <div className="flex items-center gap-3">
          {onBackToPredict && (
            <button
              type="button"
              onClick={onBackToPredict}
              className="p-2 text-slate-600 hover:text-emerald-800 hover:bg-emerald-50 rounded-xl transition cursor-pointer flex items-center gap-1.5 text-xs font-bold"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Back to Predictor</span>
            </button>
          )}
          <div className="min-w-0">
            <h1 className="text-base sm:text-lg font-extrabold text-slate-900 tracking-tight">
              Research Analytics Portal
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Tacloban City Calamansi Harvest Study • N = {RESEARCH_METADATA.clean_samples} clean samples
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs text-emerald-800 bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-200 self-start sm:self-auto">
          <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
          <span className="font-bold">Leyte Normal University</span>
        </div>
      </div>

      {/* Primary Model Hero Banner */}
      <section className="bg-gradient-to-br from-slate-900 via-emerald-950 to-teal-900 text-white rounded-2xl p-6 sm:p-7 shadow-md">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-[11px] font-bold mb-2.5">
              <Award className="w-3.5 h-3.5" />
              <span>PRIMARY MODEL • GROUPED 5-FOLD CV</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white">
              {THESIS_MODELS.primary.name}
            </h2>
            <p className="text-slate-300 text-xs sm:text-sm mt-1.5 max-w-2xl leading-relaxed">
              Evaluated using weight-grouped 5-fold cross-validation on <code className="font-mono text-emerald-300 font-semibold">{RESEARCH_METADATA.clean_samples}</code> clean samples with in-fold outlier cleaning and L2 Ridge regularization.
            </p>
          </div>

          <div className="bg-white/10 backdrop-blur-xs border border-white/15 p-4 rounded-xl text-center shrink-0 w-full sm:w-auto">
            <div className="text-[11px] uppercase tracking-wider text-emerald-200 font-bold">
              Out-of-fold R²
            </div>
            <div className="text-3xl font-extrabold font-mono text-emerald-300 mt-0.5">
              {THESIS_MODELS.primary.r2Percent.toFixed(2)}%
            </div>
            <div className="text-[11px] text-slate-300 mt-0.5 font-mono">
              MAE = {THESIS_MODELS.primary.maeMl.toFixed(4)} mL • RMSE = {THESIS_MODELS.primary.rmseMl.toFixed(4)} mL
            </div>
          </div>
        </div>
      </section>

      {/* 4 Models Comparative Table */}
      <section className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-6 sm:p-7">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <h3 className="text-lg font-bold text-slate-900 tracking-tight">
              Four-Model Cross-Validation Results (N = {RESEARCH_METADATA.clean_samples})
            </h3>
            <p className="text-xs text-slate-500">
              Out-of-fold metrics across all four weight-only regression models.
            </p>
          </div>
          <span className="px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-mono font-bold self-start sm:self-auto">
            Grouped 5-Fold CV
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50 border-y border-slate-200 text-slate-500 font-semibold uppercase tracking-wider">
                <th className="py-3 px-3.5">Regression Model</th>
                <th className="py-3 px-3.5 text-right font-mono">R² (%)</th>
                <th className="py-3 px-3.5 text-right font-mono">MAE</th>
                <th className="py-3 px-3.5 text-right font-mono">RMSE</th>
                <th className="py-3 px-3.5 text-right font-mono">MAPE</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {modelsList.map((m) => {
                const isBest = m.isChampion;
                return (
                  <tr
                    key={m.name}
                    className={`transition ${
                      isBest
                        ? 'bg-emerald-50/80 font-semibold hover:bg-emerald-50 border-t-2 border-emerald-400'
                        : 'hover:bg-slate-50'
                    }`}
                  >
                    <td className="py-3.5 px-3.5 font-bold text-slate-800 flex items-center gap-1.5">
                      {isBest ? (
                        <>
                          <Award className="w-4 h-4 text-emerald-700 shrink-0" />
                          <span className="text-emerald-950">{m.name}</span>
                        </>
                      ) : (
                        <span>{m.name}</span>
                      )}
                    </td>
                    <td
                      className={`py-3.5 px-3.5 text-right font-mono ${
                        isBest ? 'font-extrabold text-emerald-700 text-sm' : 'font-medium text-slate-800'
                      }`}
                    >
                      {m.r2Percent.toFixed(2)}%
                    </td>
                    <td
                      className={`py-3.5 px-3.5 text-right font-mono ${
                        isBest ? 'font-bold text-emerald-800' : 'text-slate-700'
                      }`}
                    >
                      {m.maeMl.toFixed(4)} mL
                    </td>
                    <td
                      className={`py-3.5 px-3.5 text-right font-mono ${
                        isBest ? 'font-bold text-emerald-800' : 'text-slate-700'
                      }`}
                    >
                      {m.rmseMl.toFixed(4)} mL
                    </td>
                    <td
                      className={`py-3.5 px-3.5 text-right font-mono ${
                        isBest ? 'font-bold text-emerald-800' : 'text-slate-700'
                      }`}
                    >
                      {m.mapePercent.toFixed(2)}%
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Mathematical Regression Equations */}
      <section className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-6 sm:p-7">
        <div className="flex items-center gap-2 mb-1">
          <Binary className="w-5 h-5 text-emerald-700" />
          <h3 className="text-lg font-extrabold text-slate-900 tracking-tight">
            Trained Regression Equations (N = {RESEARCH_METADATA.clean_samples})
          </h3>
        </div>
        <p className="text-xs text-slate-500 mb-5">
          Fitted coefficients and parameters used by the predictor, where W is calamansi weight in grams.
        </p>

        <div className="space-y-4">
          {modelsList.map((model) => {
            const isBest = model.isChampion;
            return (
              <div
                key={model.name}
                className={`p-4 rounded-xl border ${
                  isBest
                    ? 'bg-emerald-50 border-emerald-300'
                    : 'bg-slate-50 border-slate-200'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <div
                    className={`text-xs font-bold flex items-center gap-1.5 ${
                      isBest ? 'text-emerald-950' : 'text-slate-700'
                    }`}
                  >
                    {isBest && <Award className="w-3.5 h-3.5 text-emerald-700" />}
                    <span>
                      {model.name}
                      {isBest && model.alpha !== undefined &&
                        ` (Ridge α = ${model.alpha})`}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopyFormula(model.name, model.formula)}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-[11px] font-semibold text-slate-600 transition cursor-pointer shrink-0"
                  >
                    {copiedModel === model.name ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-600" />
                        <span className="text-emerald-700">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
                <code
                  className={`block p-3 rounded-lg bg-white border font-mono text-xs sm:text-sm font-bold overflow-x-auto ${
                    isBest
                      ? 'border-emerald-200 text-emerald-900'
                      : 'border-slate-200 text-slate-800'
                  }`}
                >
                  {model.formula}
                </code>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
