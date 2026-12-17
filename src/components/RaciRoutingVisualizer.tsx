import React, { useState } from 'react';
import { ExecutiveMetrics, SimulationParams } from '../simulation/opsModel';
import { ArrowRight, CheckCircle2, AlertOctagon, GitPullRequest } from 'lucide-react';

interface RaciRoutingVisualizerProps {
  params: SimulationParams;
  metrics: ExecutiveMetrics;
  onChange: (patch: Partial<SimulationParams>) => void;
}

interface RaciRow {
  activity: string;
  cs: 'R' | 'A' | 'C' | 'I';
  ops: 'R' | 'A' | 'C' | 'I';
  eng: 'R' | 'A' | 'C' | 'I';
  rule: string;
}

const RACI_ROWS: RaciRow[] = [
  {
    activity: 'Executive Account Relationship & Renewals',
    cs: 'A',
    ops: 'I',
    eng: 'I',
    rule: 'CS owns 100% of commercial messaging, QBRs, and renewal commitments.',
  },
  {
    activity: 'P1/P2 Technical Triage & SLA Execution',
    cs: 'C',
    ops: 'A',
    eng: 'C',
    rule: 'Ops acts as Incident Commander; CS receives scheduled status briefs—no ad-hoc queue jumping.',
  },
  {
    activity: 'Enterprise Onboarding Provisioning',
    cs: 'I',
    ops: 'R',
    eng: 'I',
    rule: 'CS sets business milestone dates; Ops executes standardized provisioning runbooks.',
  },
  {
    activity: 'Recurring Bug Quantification & Backlog Prioritization',
    cs: 'C',
    ops: 'R',
    eng: 'A',
    rule: 'Ops packages monthly ticket-cost data into Engineering Jira Epics; Eng commits sprint fixes.',
  },
];

export const RaciRoutingVisualizer: React.FC<RaciRoutingVisualizerProps> = ({
  params,
  metrics,
  onChange,
}) => {
  const [selectedRaciIdx, setSelectedRaciIdx] = useState<number>(1);
  const activeRule = RACI_ROWS[selectedRaciIdx];

  return (
    <section className="bg-white border border-slate-200 rounded-xl p-6">
      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4 pb-5 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
            <span>03. Cross-Functional RACI & Engineering Loop</span>
            <span aria-hidden="true">·</span>
            <span>CS / Ops / Product & Engineering</span>
          </div>
          <h2 className="text-xl font-semibold text-slate-900 tracking-tight">
            Clean Accountability Lanes & Voice-of-Operations Product Feedback
          </h2>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl">
            Separates customer relationship ownership (CS) from operational execution (Ops), while converting repetitive manual tickets into quantified Engineering fixes.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onChange({ raciClean: !params.raciClean })}
            className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              params.raciClean
                ? 'bg-emerald-700 text-white hover:bg-emerald-800'
                : 'bg-slate-900 text-white hover:bg-slate-800'
            }`}
          >
            {params.raciClean ? 'RACI Lanes: Clean' : 'Enforce Clean RACI'}
          </button>
          <button
            type="button"
            onClick={() => onChange({ engLoopEnabled: !params.engLoopEnabled })}
            className={`px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              params.engLoopEnabled
                ? 'bg-sky-700 text-white border-sky-700 hover:bg-sky-800'
                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
            }`}
          >
            {params.engLoopEnabled ? 'Eng Bug Loop: Active' : 'Activate Eng Loop'}
          </button>
        </div>
      </div>

      {/* Animated Topology Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-5">
        <div className="lg:col-span-7 bg-slate-50/70 border border-slate-200/80 rounded-lg p-4">
          <div className="flex items-center justify-between text-xs text-slate-600 mb-3">
            <span className="font-semibold text-slate-800">Live Escalation & Defect Signal Topology</span>
            <span
              className={`inline-flex items-center gap-1.5 font-mono tabular-nums font-medium ${
                params.raciClean ? 'text-emerald-700' : 'text-red-700'
              }`}
            >
              {params.raciClean ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Re-routing Ping-Pong: {metrics.escalationPingPongPct}%</span>
                </>
              ) : (
                <>
                  <AlertOctagon className="w-3.5 h-3.5" />
                  <span>Re-routing Ping-Pong: {metrics.escalationPingPongPct}% (Stepping on Toes)</span>
                </>
              )}
            </span>
          </div>

          <svg
            viewBox="0 0 680 260"
            className="w-full h-auto"
            role="img"
            aria-label="Animated cross-functional routing diagram between Customer, CS, Operations, and Engineering"
          >
            <defs>
              <marker id="arrow-emerald" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#059669" />
              </marker>
              <marker id="arrow-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#dc2626" />
              </marker>
              <marker id="arrow-sky" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#0284c7" />
              </marker>
            </defs>

            {/* Node 1: Customer Signal */}
            <rect x="18" y="88" width="128" height="84" rx="8" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
            <text x="82" y="118" textAnchor="middle" className="fill-slate-900 text-[12px] font-semibold">
              Customer Demand
            </text>
            <text x="82" y="136" textAnchor="middle" className="fill-slate-500 text-[10px]">
              Escalations & Onboarding
            </text>
            <text x="82" y="154" textAnchor="middle" className="fill-slate-700 text-[10px] font-mono tabular-nums">
              {metrics.monthlyIncomingDemand.toLocaleString()}/mo
            </text>

            {/* Node 2: Customer Success */}
            <rect
              x="228"
              y="22"
              width="174"
              height="76"
              rx="8"
              fill="#ffffff"
              stroke={params.raciClean ? '#059669' : '#dc2626'}
              strokeWidth="1.5"
            />
            <text x="315" y="48" textAnchor="middle" className="fill-slate-900 text-[12px] font-semibold">
              Customer Success
            </text>
            <text x="315" y="65" textAnchor="middle" className="fill-slate-500 text-[10px]">
              {params.raciClean ? 'Relationship & Executive Comms' : 'Ad-hoc Slack Escalations'}
            </text>
            <text x="315" y="82" textAnchor="middle" className="fill-slate-600 text-[10px] font-mono">
              {params.raciClean ? 'Accountable: Commercial' : 'Blurred Ownership'}
            </text>

            {/* Node 3: Online Operations */}
            <rect
              x="228"
              y="156"
              width="174"
              height="82"
              rx="8"
              fill="#ffffff"
              stroke={params.raciClean ? '#0284c7' : '#d97706'}
              strokeWidth="1.5"
            />
            <text x="315" y="182" textAnchor="middle" className="fill-slate-900 text-[12px] font-semibold">
              Online Operations
            </text>
            <text x="315" y="199" textAnchor="middle" className="fill-slate-500 text-[10px]">
              {params.raciClean ? 'SLA Execution & Triage' : 'Absorbing Manual Bugs'}
            </text>
            <text x="315" y="218" textAnchor="middle" className="fill-slate-700 text-[10px] font-mono tabular-nums">
              SLA: {metrics.slaAttainmentPct}%
            </text>

            {/* Node 4: Product & Engineering */}
            <rect
              x="488"
              y="88"
              width="172"
              height="84"
              rx="8"
              fill="#ffffff"
              stroke={params.engLoopEnabled ? '#0284c7' : '#cbd5e1'}
              strokeWidth="1.5"
            />
            <text x="574" y="116" textAnchor="middle" className="fill-slate-900 text-[12px] font-semibold">
              Product & Engineering
            </text>
            <text x="574" y="134" textAnchor="middle" className="fill-slate-500 text-[10px]">
              {params.engLoopEnabled ? 'Quantified Defect Epics' : 'No Ops Feedback Loop'}
            </text>
            <text
              x="574"
              y="154"
              textAnchor="middle"
              className={`text-[10px] font-mono tabular-nums ${
                params.engLoopEnabled ? 'fill-emerald-700' : 'fill-red-700'
              }`}
            >
              Bug Waste: ${(metrics.avoidableBugCostMonthly / 1000).toFixed(1)}k/mo
            </text>

            {/* Paths from Customer to CS & Ops */}
            <path
              d="M 146 112 C 185 112, 185 60, 226 60"
              fill="none"
              stroke={params.raciClean ? '#059669' : '#dc2626'}
              strokeWidth="2"
              className="animate-flow-dash"
              markerEnd={params.raciClean ? 'url(#arrow-emerald)' : 'url(#arrow-red)'}
            />
            <path
              d="M 146 148 C 185 148, 185 196, 226 196"
              fill="none"
              stroke="#0284c7"
              strokeWidth="2"
              className="animate-flow-dash"
              markerEnd="url(#arrow-sky)"
            />

            {/* CS <-> Ops Boundary Line */}
            {params.raciClean ? (
              <path
                d="M 315 154 L 315 102"
                fill="none"
                stroke="#059669"
                strokeWidth="2"
                className="animate-flow-dash"
                markerEnd="url(#arrow-emerald)"
              />
            ) : (
              <>
                <path
                  d="M 295 98 L 295 154"
                  fill="none"
                  stroke="#dc2626"
                  strokeWidth="2"
                  className="animate-flow-dash"
                  markerEnd="url(#arrow-red)"
                />
                <path
                  d="M 335 156 L 335 100"
                  fill="none"
                  stroke="#dc2626"
                  strokeWidth="2"
                  className="animate-flow-dash"
                  markerEnd="url(#arrow-red)"
                />
              </>
            )}

            <text
              x="315"
              y="131"
              textAnchor="middle"
              className={`text-[10px] font-medium ${
                params.raciClean ? 'fill-emerald-700' : 'fill-red-700'
              }`}
            >
              {params.raciClean ? 'Scheduled Briefs Only' : 'Ping-Pong Loop'}
            </text>

            {/* Ops -> Engineering Feedback Loop */}
            <path
              d="M 402 196 C 446 196, 446 145, 486 145"
              fill="none"
              stroke={params.engLoopEnabled ? '#0284c7' : '#cbd5e1'}
              strokeWidth={params.engLoopEnabled ? '2.5' : '1.5'}
              className={params.engLoopEnabled ? 'animate-flow-dash' : ''}
              markerEnd={params.engLoopEnabled ? 'url(#arrow-sky)' : undefined}
            />
            {params.engLoopEnabled && (
              <path
                d="M 488 112 C 442 112, 442 68, 404 68"
                fill="none"
                stroke="#059669"
                strokeWidth="2"
                className="animate-flow-dash"
                markerEnd="url(#arrow-emerald)"
              />
            )}
            <text
              x="445"
              y="222"
              textAnchor="middle"
              className="fill-slate-600 text-[10px] font-mono"
            >
              {params.engLoopEnabled ? 'Jira ROI Epic' : 'Manual Workaround'}
            </text>
          </svg>
        </div>

        {/* Interactive RACI Matrix */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-4">
          <div className="border border-slate-200 rounded-lg overflow-hidden">
            <div className="bg-slate-50 px-4 py-2.5 border-b border-slate-200 flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-800">Interactive RACI Matrix</span>
              <span className="text-[11px] text-slate-500">Click row to inspect rule</span>
            </div>
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 bg-white">
                  <th className="py-2.5 px-3 font-medium">Workflow</th>
                  <th className="py-2.5 px-2.5 font-medium text-center">CS</th>
                  <th className="py-2.5 px-2.5 font-medium text-center">Ops</th>
                  <th className="py-2.5 px-2.5 font-medium text-center">Eng</th>
                </tr>
              </thead>
              <tbody>
                {RACI_ROWS.map((row, idx) => {
                  const selected = idx === selectedRaciIdx;
                  return (
                    <tr
                      key={row.activity}
                      onClick={() => setSelectedRaciIdx(idx)}
                      className={`border-b last:border-b-0 border-slate-100 cursor-pointer transition-colors ${
                        selected ? 'bg-sky-50/70' : 'hover:bg-slate-50'
                      }`}
                    >
                      <td className="py-2.5 px-3 font-medium text-slate-800">{row.activity}</td>
                      {(['cs', 'ops', 'eng'] as const).map((col) => {
                        const val = row[col];
                        return (
                          <td
                            key={col}
                            className={`py-2.5 px-2.5 text-center font-mono font-semibold ${
                              val === 'A'
                                ? 'text-sky-700'
                                : val === 'R'
                                ? 'text-emerald-700'
                                : 'text-slate-400'
                            }`}
                          >
                            {val}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 text-xs space-y-2">
            <div className="flex items-center justify-between text-slate-900 font-semibold">
              <span>Operating Boundary Rule</span>
              <span className="inline-flex items-center gap-1 text-sky-700 font-mono">
                <GitPullRequest className="w-3.5 h-3.5" />
                <span>{params.engLoopEnabled ? 'Jira Sync On' : 'Manual Queue'}</span>
              </span>
            </div>
            <p className="text-slate-600 leading-relaxed">{activeRule.rule}</p>
            <div className="flex items-center gap-2 text-[11px] text-slate-500 pt-1 border-t border-slate-200">
              <span>A = Accountable</span>
              <span aria-hidden="true">·</span>
              <span>R = Responsible</span>
              <span aria-hidden="true">·</span>
              <span>C = Consulted</span>
              <span aria-hidden="true">·</span>
              <span>I = Informed</span>
              <ArrowRight className="w-3 h-3 ml-auto text-slate-400" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
