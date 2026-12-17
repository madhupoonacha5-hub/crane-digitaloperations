import React from 'react';
import { ExecutiveMetrics, SCENARIOS, SimulationParams } from '../simulation/opsModel';
import { AlertTriangle, CheckCircle2, SlidersHorizontal } from 'lucide-react';

interface CapacityForecasterProps {
  params: SimulationParams;
  metrics: ExecutiveMetrics;
  onChange: (patch: Partial<SimulationParams>) => void;
  compact?: boolean;
}

export const CapacityForecaster: React.FC<CapacityForecasterProps> = ({
  params,
  metrics,
  onChange,
  compact = false,
}) => {
  const scenario = SCENARIOS[params.scenario];
  const series = metrics.weeklySeries;

  const maxVal = Math.max(
    ...series.map((w) => Math.max(w.rawDemand, w.forecastCapacity, w.netAgentDemand + w.backlogTickets * 0.45)),
    4000
  );

  const chartWidth = 760;
  const chartHeight = compact ? 230 : 280;
  const padLeft = 48;
  const padRight = 20;
  const padTop = 24;
  const padBottom = 32;
  const innerW = chartWidth - padLeft - padRight;
  const innerH = chartHeight - padTop - padBottom;
  const colStep = innerW / series.length;

  const yPos = (val: number) => padTop + innerH - (val / maxVal) * innerH;

  const capacityPolyline = series
    .map((pt, i) => `${padLeft + i * colStep + colStep / 2},${yPos(pt.forecastCapacity)}`)
    .join(' ');

  const rawDemandPolyline = series
    .map((pt, i) => `${padLeft + i * colStep + colStep / 2},${yPos(pt.rawDemand)}`)
    .join(' ');

  const breachWeeks = series.filter((w) => w.utilizationPct > 95).length;

  return (
    <section className="bg-white border border-slate-200 rounded-xl p-6">
      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4 pb-5 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
            <span>01. Demand-to-Capacity Engine</span>
            <span aria-hidden="true">·</span>
            <span>{scenario.label}</span>
            <span aria-hidden="true">·</span>
            <span>12-Week S&OP Horizon</span>
          </div>
          <h2 className="text-xl font-semibold text-slate-900 tracking-tight">
            Eliminating Reactive Firefighting with Forward Capacity Modeling
          </h2>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl">
            {params.sopGateEnabled
              ? 'S&OP Readiness Gate active: Sales pipeline signals trigger staffing & flex buffer adjustments 2 weeks before deal go-lives hit Ops.'
              : 'Reactive mode: Sales closes and rollouts land without Ops lead time, causing utilization spikes above 100% and compounding backlog.'}
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="text-right">
            <div className="text-xs text-slate-500">Capacity State</div>
            <div
              className={`inline-flex items-center gap-1.5 text-sm font-semibold tabular-nums ${
                breachWeeks === 0
                  ? 'text-emerald-700'
                  : breachWeeks <= 3
                  ? 'text-amber-700'
                  : 'text-red-700'
              }`}
            >
              {breachWeeks === 0 ? (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Balanced ({metrics.opsUtilizationPct}% Util)</span>
                </>
              ) : (
                <>
                  <AlertTriangle className="w-4 h-4" />
                  <span>{breachWeeks} Breach Weeks ({metrics.opsUtilizationPct}% Util)</span>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-5 items-stretch">
        {/* Left: Interactive SVG Stage */}
        <div className="lg:col-span-8 flex flex-col justify-between bg-slate-50/70 border border-slate-200/80 rounded-lg p-4">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-3 text-xs text-slate-600">
            <div className="flex flex-wrap items-center gap-4">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-0.5 bg-slate-400 inline-block" />
                <span>Gross Demand (Pre-Deflection)</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 bg-sky-600 rounded-xs inline-block" />
                <span>Net Agent Load</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 bg-red-600 rounded-xs inline-block" />
                <span>Over-Capacity Breach</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-0.5 bg-emerald-600 inline-block" />
                <span>Modelled Staff Capacity</span>
              </span>
            </div>
            <span className="font-mono tabular-nums text-slate-500">
              Peak Backlog: {Math.max(...series.map((s) => s.backlogTickets)).toLocaleString()} tickets
            </span>
          </div>

          <div className="w-full overflow-x-auto">
            <svg
              viewBox={`0 0 ${chartWidth} ${chartHeight}`}
              className="w-full h-auto min-w-[540px]"
              role="img"
              aria-label="12-week operational demand versus modeled capacity chart"
            >
              {/* Horizontal Grid Lines */}
              {[0.25, 0.5, 0.75, 1].map((ratio) => {
                const val = Math.round(maxVal * ratio);
                const y = yPos(val);
                return (
                  <g key={ratio}>
                    <line
                      x1={padLeft}
                      y1={y}
                      x2={chartWidth - padRight}
                      y2={y}
                      stroke="#e2e8f0"
                      strokeDasharray="3 3"
                    />
                    <text
                      x={padLeft - 8}
                      y={y + 4}
                      textAnchor="end"
                      className="fill-slate-400 text-[10px] font-mono tabular-nums"
                    >
                      {val}
                    </text>
                  </g>
                );
              })}

              {/* Weekly Demand Bars */}
              {series.map((pt, i) => {
                const xCenter = padLeft + i * colStep + colStep / 2;
                const barW = Math.min(28, colStep * 0.54);
                const barTop = yPos(pt.netAgentDemand);
                const barH = Math.max(2, padTop + innerH - barTop);
                const isOver = pt.netAgentDemand > pt.forecastCapacity;

                return (
                  <g key={pt.weekLabel}>
                    <rect
                      x={xCenter - barW / 2}
                      y={barTop}
                      width={barW}
                      height={barH}
                      rx={3}
                      className={`transition-all duration-300 ${
                        isOver ? 'fill-red-500/85' : 'fill-sky-600/85'
                      }`}
                    />
                    {/* Backlog overflow cap */}
                    {pt.backlogTickets > 80 && (
                      <rect
                        x={xCenter - barW / 2}
                        y={Math.max(padTop, barTop - Math.min(26, pt.backlogTickets / 45))}
                        width={barW}
                        height={Math.min(24, pt.backlogTickets / 45)}
                        rx={2}
                        className="fill-amber-500/80 transition-all duration-300"
                      />
                    )}
                    <text
                      x={xCenter}
                      y={chartHeight - 10}
                      textAnchor="middle"
                      className="fill-slate-500 text-[11px] font-mono tabular-nums"
                    >
                      {pt.weekLabel}
                    </text>
                  </g>
                );
              })}

              {/* Gross Demand Dashed Line */}
              <polyline
                fill="none"
                stroke="#94a3b8"
                strokeWidth={1.75}
                strokeDasharray="4 4"
                points={rawDemandPolyline}
              />

              {/* Modeled Capacity Line */}
              <polyline
                fill="none"
                stroke="#059669"
                strokeWidth={2.5}
                points={capacityPolyline}
                className="transition-all duration-300"
              />

              {/* Capacity Nodes */}
              {series.map((pt, i) => {
                const cx = padLeft + i * colStep + colStep / 2;
                const cy = yPos(pt.forecastCapacity);
                return (
                  <circle
                    key={`node-${pt.weekLabel}`}
                    cx={cx}
                    cy={cy}
                    r={3.5}
                    className="fill-white stroke-emerald-600 transition-all duration-300"
                    strokeWidth={2}
                  />
                );
              })}
            </svg>
          </div>
        </div>

        {/* Right: Control & Cadence Deck */}
        <div className="lg:col-span-4 flex flex-col justify-between gap-4 bg-slate-50/50 border border-slate-200/80 rounded-lg p-4">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-800">
                <SlidersHorizontal className="w-3.5 h-3.5 text-slate-500" />
                <span>S&OP Planning Controls</span>
              </span>
              <span className="text-xs font-mono tabular-nums text-slate-500">
                Lead Time: {params.sopGateEnabled ? '14d Forward' : '0d Reactive'}
              </span>
            </div>

            {/* Toggle S&OP Gate */}
            <div className="flex items-center justify-between gap-3 py-2.5 px-3 bg-white border border-slate-200 rounded-lg">
              <div>
                <div className="text-sm font-medium text-slate-900">Sales/CS S&OP Readiness Gate</div>
                <div className="text-xs text-slate-500">Model pipeline closes 2 weeks ahead</div>
              </div>
              <button
                type="button"
                onClick={() => onChange({ sopGateEnabled: !params.sopGateEnabled })}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  params.sopGateEnabled
                    ? 'bg-emerald-700 text-white hover:bg-emerald-800'
                    : 'bg-slate-200 text-slate-800 hover:bg-slate-300'
                }`}
              >
                {params.sopGateEnabled ? 'Gate Active' : 'Enable Gate'}
              </button>
            </div>

            {/* Flex Buffer Slider */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="flex-buffer" className="font-medium text-slate-700">
                  Cross-Trained Flex Buffer Pool
                </label>
                <span className="font-mono tabular-nums font-semibold text-slate-900">
                  +{params.flexBufferPct}% capacity
                </span>
              </div>
              <input
                id="flex-buffer"
                type="range"
                min={0}
                max={25}
                step={1}
                value={params.flexBufferPct}
                onChange={(e) => onChange({ flexBufferPct: Number(e.target.value) })}
                className="w-full accent-sky-700 cursor-pointer"
              />
              <div className="flex justify-between text-[11px] text-slate-400 font-mono">
                <span>0% Rigid</span>
                <span>15% Target</span>
                <span>25% Surge</span>
              </div>
            </div>

            {/* Demand Multiplier */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="demand-mult" className="font-medium text-slate-700">
                  Sales Pipeline Volume Multiplier
                </label>
                <span className="font-mono tabular-nums font-semibold text-slate-900">
                  {params.volumeGrowthMultiplier.toFixed(2)}x
                </span>
              </div>
              <input
                id="demand-mult"
                type="range"
                min={1}
                max={2.6}
                step={0.1}
                value={params.volumeGrowthMultiplier}
                onChange={(e) => onChange({ volumeGrowthMultiplier: Number(e.target.value) })}
                className="w-full accent-sky-700 cursor-pointer"
              />
            </div>
          </div>

          {/* Cadence Summary */}
          <div className="pt-3 border-t border-slate-200 text-xs text-slate-600 space-y-1.5">
            <div className="font-semibold text-slate-800">Operating Cadence Artifact</div>
            <div className="flex justify-between">
              <span>Forecast Accuracy Target</span>
              <span className="font-mono tabular-nums text-slate-900">
                {params.sopGateEnabled ? '±6.4% (On Target)' : '±34.2% (Miss)'}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Projected SLA Attainment</span>
              <span className="font-mono tabular-nums text-slate-900">{metrics.slaAttainmentPct}%</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
