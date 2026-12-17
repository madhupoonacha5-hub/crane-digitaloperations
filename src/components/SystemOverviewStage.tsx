import React from 'react';
import { ExecutiveMetrics, PillarTab, SimulationParams } from '../simulation/opsModel';
import { ArrowRight } from 'lucide-react';

interface SystemOverviewStageProps {
  params: SimulationParams;
  metrics: ExecutiveMetrics;
  onSelectPillar: (tab: PillarTab) => void;
}

export const SystemOverviewStage: React.FC<SystemOverviewStageProps> = ({
  params,
  metrics,
  onSelectPillar,
}) => {
  const cbsCount = metrics.workflows.filter((w) => w.standardWorkActive).length;

  const phaseLabel =
    params.day < 20
      ? 'Phase 0 · Reactive Firefighting Baseline'
      : params.day < 45
      ? 'Phase 1 · RACI Boundaries & S&OP Gate Installed'
      : params.day < 75
      ? 'Phase 2 · CBS Standard Work & Engineering Loop Active'
      : 'Phase 3 · Non-Linear Deflection & Scale Achieved';

  return (
    <section className="bg-white border border-slate-200 rounded-xl p-6">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-5 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
            <span>End-to-End Digital Operations Emulator</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">Day {Math.round(params.day)} of 90</span>
            <span aria-hidden="true">·</span>
            <span>{phaseLabel}</span>
          </div>
          <h2 className="text-xl font-semibold text-slate-900 tracking-tight">
            Live Operating System Architecture
          </h2>
        </div>
        <div className="text-xs text-slate-500">
          Click any operational stage below to inspect and tune its live controls
        </div>
      </div>

      {/* Unified Live Signal Flow SVG */}
      <div className="mt-5 bg-slate-50/70 border border-slate-200/80 rounded-lg p-4 overflow-x-auto">
        <svg
          viewBox="0 0 960 220"
          className="w-full h-auto min-w-[740px]"
          role="img"
          aria-label="End-to-end automated digital operations flow across Capacity, CBS Controls, RACI, and Cost-to-Serve"
        >
          <defs>
            <marker id="sys-arrow-sky" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#0284c7" />
            </marker>
            <marker id="sys-arrow-emerald" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#059669" />
            </marker>
            <marker id="sys-arrow-amber" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#d97706" />
            </marker>
          </defs>

          {/* Stage 1: S&OP Capacity Gate */}
          <g
            onClick={() => onSelectPillar('capacity')}
            className="cursor-pointer group"
          >
            <rect
              x="16"
              y="32"
              width="202"
              height="156"
              rx="10"
              fill="#ffffff"
              stroke={params.sopGateEnabled ? '#059669' : '#dc2626'}
              strokeWidth="1.75"
            />
            <text x="32" y="58" className="fill-slate-500 text-[10px] font-mono">
              01. CAPACITY & S&OP
            </text>
            <text x="32" y="80" className="fill-slate-900 text-[13px] font-semibold">
              {params.sopGateEnabled ? '14-Day Forward Gate' : 'Unplanned Surge'}
            </text>
            <text x="32" y="102" className="fill-slate-600 text-[11px]">
              Demand: {metrics.monthlyIncomingDemand.toLocaleString()}/mo
            </text>
            <text
              x="32"
              y="124"
              className={`text-[12px] font-mono tabular-nums font-semibold ${
                metrics.opsUtilizationPct > 95 ? 'fill-red-700' : 'fill-emerald-700'
              }`}
            >
              Util: {metrics.opsUtilizationPct}% · SLA {metrics.slaAttainmentPct}%
            </text>
            <text x="32" y="168" className="fill-sky-700 text-[11px] font-medium">
              Open Capacity Simulator →
            </text>
          </g>

          {/* Connector 1 -> 2 */}
          <path
            d="M 218 110 L 254 110"
            fill="none"
            stroke={params.sopGateEnabled ? '#059669' : '#d97706'}
            strokeWidth="2.25"
            className="animate-flow-dash"
            markerEnd={params.sopGateEnabled ? 'url(#sys-arrow-emerald)' : 'url(#sys-arrow-amber)'}
          />

          {/* Stage 2: CBS Standard Work */}
          <g
            onClick={() => onSelectPillar('cbs')}
            className="cursor-pointer"
          >
            <rect
              x="258"
              y="32"
              width="202"
              height="156"
              rx="10"
              fill="#ffffff"
              stroke={cbsCount >= 3 ? '#059669' : cbsCount >= 1 ? '#d97706' : '#dc2626'}
              strokeWidth="1.75"
            />
            <text x="274" y="58" className="fill-slate-500 text-[10px] font-mono">
              02. CBS CONTROLS
            </text>
            <text x="274" y="80" className="fill-slate-900 text-[13px] font-semibold">
              {cbsCount === 4 ? 'Standard Work Active' : 'Tribal Variance'}
            </text>
            <text x="274" y="102" className="fill-slate-600 text-[11px]">
              Streams Standardized: {cbsCount}/4
            </text>
            <text
              x="274"
              y="124"
              className={`text-[12px] font-mono tabular-nums font-semibold ${
                cbsCount >= 3 ? 'fill-emerald-700' : 'fill-amber-700'
              }`}
            >
              PDCA Bowler · 3x Backups
            </text>
            <text x="274" y="168" className="fill-sky-700 text-[11px] font-medium">
              Inspect CBS Bowler →
            </text>
          </g>

          {/* Connector 2 -> 3 */}
          <path
            d="M 460 110 L 496 110"
            fill="none"
            stroke={params.raciClean ? '#0284c7' : '#d97706'}
            strokeWidth="2.25"
            className="animate-flow-dash"
            markerEnd={params.raciClean ? 'url(#sys-arrow-sky)' : 'url(#sys-arrow-amber)'}
          />

          {/* Stage 3: RACI & Engineering Loop */}
          <g
            onClick={() => onSelectPillar('raci')}
            className="cursor-pointer"
          >
            <rect
              x="500"
              y="32"
              width="202"
              height="156"
              rx="10"
              fill="#ffffff"
              stroke={params.raciClean && params.engLoopEnabled ? '#0284c7' : '#d97706'}
              strokeWidth="1.75"
            />
            <text x="516" y="58" className="fill-slate-500 text-[10px] font-mono">
              03. RACI & ENG LOOP
            </text>
            <text x="516" y="80" className="fill-slate-900 text-[13px] font-semibold">
              {params.raciClean ? 'Clean Ownership Lanes' : 'CS / Ops Overlap'}
            </text>
            <text x="516" y="102" className="fill-slate-600 text-[11px]">
              Ping-Pong Rate: {metrics.escalationPingPongPct}%
            </text>
            <text
              x="516"
              y="124"
              className={`text-[12px] font-mono tabular-nums font-semibold ${
                params.engLoopEnabled ? 'fill-sky-700' : 'fill-red-700'
              }`}
            >
              Bug Waste: ${(metrics.avoidableBugCostMonthly / 1000).toFixed(1)}k/mo
            </text>
            <text x="516" y="168" className="fill-sky-700 text-[11px] font-medium">
              Open RACI Topology →
            </text>
          </g>

          {/* Connector 3 -> 4 */}
          <path
            d="M 702 110 L 738 110"
            fill="none"
            stroke="#059669"
            strokeWidth="2.25"
            className="animate-flow-dash"
            markerEnd="url(#sys-arrow-emerald)"
          />

          {/* Stage 4: Deflection & Cost-to-Serve */}
          <g
            onClick={() => onSelectPillar('economics')}
            className="cursor-pointer"
          >
            <rect
              x="742"
              y="32"
              width="202"
              height="156"
              rx="10"
              fill="#0f172a"
              stroke="#0f172a"
              strokeWidth="1.75"
            />
            <text x="758" y="58" className="fill-slate-400 text-[10px] font-mono">
              04. COST-TO-SERVE
            </text>
            <text x="758" y="80" className="fill-white text-[13px] font-semibold">
              {metrics.deflectionPct}% Volume Deflected
            </text>
            <text x="758" y="102" className="fill-slate-300 text-[11px]">
              Agent Queue: {metrics.humanHandledTickets.toLocaleString()}/mo
            </text>
            <text x="758" y="124" className="fill-emerald-400 text-[12px] font-mono tabular-nums font-semibold">
              ${metrics.costPerTicket.toFixed(2)} / ticket
            </text>
            <text x="758" y="168" className="fill-sky-300 text-[11px] font-medium">
              Explore Unit Economics →
            </text>
          </g>
        </svg>
      </div>

      {/* Quick Pillar Action Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-5">
        <button
          type="button"
          onClick={() => onSelectPillar('capacity')}
          className="text-left p-3.5 rounded-lg border border-slate-200 hover:border-slate-300 hover:bg-slate-50/80 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-xs font-semibold text-slate-900">
            <span>1. Capacity Forecasting</span>
            <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
          </div>
          <p className="text-xs text-slate-600 mt-1">
            Translates CRM pipeline into staffing 14 days before go-live spikes hit.
          </p>
        </button>

        <button
          type="button"
          onClick={() => onSelectPillar('cbs')}
          className="text-left p-3.5 rounded-lg border border-slate-200 hover:border-slate-300 hover:bg-slate-50/80 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-xs font-semibold text-slate-900">
            <span>2. CBS Standard Work</span>
            <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
          </div>
          <p className="text-xs text-slate-600 mt-1">
            Replaces single-owner heroics with SOPs, skill matrices, and PDCA bowlers.
          </p>
        </button>

        <button
          type="button"
          onClick={() => onSelectPillar('raci')}
          className="text-left p-3.5 rounded-lg border border-slate-200 hover:border-slate-300 hover:bg-slate-50/80 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-xs font-semibold text-slate-900">
            <span>3. RACI & Eng Feedback</span>
            <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
          </div>
          <p className="text-xs text-slate-600 mt-1">
            Draws clean CS/Ops lanes and turns defect volume into funded Eng epics.
          </p>
        </button>

        <button
          type="button"
          onClick={() => onSelectPillar('economics')}
          className="text-left p-3.5 rounded-lg border border-slate-200 hover:border-slate-300 hover:bg-slate-50/80 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-xs font-semibold text-slate-900">
            <span>4. Non-Linear Scale</span>
            <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
          </div>
          <p className="text-xs text-slate-600 mt-1">
            Drives ~60% deflection and halves cost-per-ticket ($27.40 → $13–$18).
          </p>
        </button>
      </div>
    </section>
  );
};
