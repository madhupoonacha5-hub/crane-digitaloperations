import React from 'react';
import { ExecutiveMetrics, SCENARIOS, SimulationParams } from '../simulation/opsModel';
import { TrendingDown, Layers } from 'lucide-react';

interface CostToServeEngineProps {
  params: SimulationParams;
  metrics: ExecutiveMetrics;
  onChange: (patch: Partial<SimulationParams>) => void;
}

export const CostToServeEngine: React.FC<CostToServeEngineProps> = ({
  params,
  metrics,
  onChange,
}) => {
  const scenario = SCENARIOS[params.scenario];

  // Scaling curve points from 1.0x to 3.0x customer growth
  const growthSteps = [1.0, 1.5, 2.0, 2.5, 3.0];
  const baseFte = 48;
  const decoupledMultiplier =
    (1 - params.deflectionRatePct / 100) *
    (1 - params.automationAhtCutPct / 100) *
    (params.engLoopEnabled ? 1 - scenario.defectShare * 0.68 : 1);

  const curveW = 460;
  const curveH = 195;
  const padL = 42;
  const padR = 16;
  const padT = 18;
  const padB = 28;
  const innerW = curveW - padL - padR;
  const innerH = curveH - padT - padB;
  const maxHeadcount = Math.round(baseFte * 3.0);

  const xAt = (idx: number) => padL + (idx / (growthSteps.length - 1)) * innerW;
  const yAt = (fte: number) => padT + innerH - (fte / maxHeadcount) * innerH;

  const linearPoints = growthSteps
    .map((g, i) => `${xAt(i)},${yAt(Math.round(baseFte * g))}`)
    .join(' ');

  const decoupledPoints = growthSteps
    .map((g, i) => `${xAt(i)},${yAt(Math.max(10, Math.round(baseFte * g * decoupledMultiplier * 1.15)))}`)
    .join(' ');

  const engEliminatedTickets = Math.round(
    metrics.monthlyIncomingDemand * (params.engLoopEnabled ? scenario.defectShare * 0.68 : 0)
  );
  const selfServeDeflected = Math.max(0, metrics.deflectedTickets - engEliminatedTickets);

  return (
    <section className="bg-white border border-slate-200 rounded-xl p-6">
      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4 pb-5 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
            <span>04. Cost-to-Serve & Deflection Architecture</span>
            <span aria-hidden="true">·</span>
            <span>Non-Linear Scale Engine</span>
          </div>
          <h2 className="text-xl font-semibold text-slate-900 tracking-tight">
            Decoupling Service Volume from Headcount Growth (~60% Deflection)
          </h2>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl">
            Eliminates root defects, deflects repetitive Tier-1 load via self-service, and compresses agent handle time—driving blended cost-per-ticket from $27.40 down into the $13–$18 benchmark band.
          </p>
        </div>

        <div className="flex items-center gap-6 shrink-0">
          <div className="text-right">
            <div className="text-xs text-slate-500">Blended Cost / Ticket</div>
            <div className="inline-flex items-center gap-1.5 text-2xl font-bold font-mono tabular-nums text-emerald-700">
              <TrendingDown className="w-5 h-5" />
              <span>${metrics.costPerTicket.toFixed(2)}</span>
            </div>
          </div>
          <div className="text-right border-l border-slate-200 pl-6">
            <div className="text-xs text-slate-500">FTE Headcount Avoided</div>
            <div className="text-2xl font-bold font-mono tabular-nums text-slate-900">
              {metrics.headcountAvoided} FTEs
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-5 items-stretch">
        {/* Left: 3-Stage Deflection Funnel */}
        <div className="lg:col-span-5 bg-slate-50/70 border border-slate-200/80 rounded-lg p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-xs mb-3">
              <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800">
                <Layers className="w-3.5 h-3.5 text-sky-700" />
                <span>Volume Deflection Funnel (Monthly)</span>
              </span>
              <span className="font-mono tabular-nums text-emerald-700 font-semibold">
                {metrics.deflectionPct}% Total Deflected
              </span>
            </div>

            <div className="space-y-2.5 text-xs">
              {/* Stage 0 */}
              <div className="bg-white border border-slate-200 rounded-lg p-3">
                <div className="flex justify-between items-center mb-1.5">
                  <span className="font-medium text-slate-700">1. Gross Customer Demand</span>
                  <span className="font-mono tabular-nums font-semibold text-slate-900">
                    {metrics.monthlyIncomingDemand.toLocaleString()} tickets
                  </span>
                </div>
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-slate-700 w-full" />
                </div>
              </div>

              {/* Stage 1 */}
              <div className="bg-white border border-slate-200 rounded-lg p-3">
                <div className="flex justify-between items-center mb-1.5">
                  <span className="font-medium text-slate-700">2. Eliminated by Eng Defect Fixes</span>
                  <span className="font-mono tabular-nums font-semibold text-sky-700">
                    -{engEliminatedTickets.toLocaleString()} tickets
                  </span>
                </div>
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-sky-600 transition-all duration-300"
                    style={{
                      width: `${Math.min(
                        100,
                        Math.round((engEliminatedTickets / Math.max(1, metrics.monthlyIncomingDemand)) * 100)
                      )}%`,
                    }}
                  />
                </div>
              </div>

              {/* Stage 2 */}
              <div className="bg-white border border-slate-200 rounded-lg p-3">
                <div className="flex justify-between items-center mb-1.5">
                  <span className="font-medium text-slate-700">3. Self-Service & Guided Deflection</span>
                  <span className="font-mono tabular-nums font-semibold text-emerald-700">
                    -{selfServeDeflected.toLocaleString()} tickets
                  </span>
                </div>
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-600 transition-all duration-300"
                    style={{
                      width: `${Math.min(
                        100,
                        Math.round((selfServeDeflected / Math.max(1, metrics.monthlyIncomingDemand)) * 100)
                      )}%`,
                    }}
                  />
                </div>
              </div>

              {/* Stage 3 */}
              <div className="bg-slate-900 text-white rounded-lg p-3">
                <div className="flex justify-between items-center mb-1">
                  <span className="font-medium text-slate-200">4. Net Human-Handled Queue</span>
                  <span className="font-mono tabular-nums font-semibold text-white">
                    {metrics.humanHandledTickets.toLocaleString()} tickets
                  </span>
                </div>
                <div className="flex justify-between text-[11px] text-slate-300 font-mono tabular-nums">
                  <span>Required Ops FTEs: {metrics.requiredHeadcount}</span>
                  <span>vs. Linear: {metrics.linearHeadcountWithoutTransformation}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Middle/Right: Scaling Curve & Levers */}
        <div className="lg:col-span-7 flex flex-col justify-between gap-4">
          <div className="bg-slate-50/70 border border-slate-200/80 rounded-lg p-4">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-2 text-xs">
              <span className="font-semibold text-slate-800">Headcount Growth Curve (1.0x to 3.0x Business Scale)</span>
              <div className="flex items-center gap-4 text-slate-600">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-0.5 bg-red-600 inline-block" />
                  <span>Linear Hiring</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-0.5 bg-emerald-600 inline-block" />
                  <span>Decoupled Ops Model</span>
                </span>
              </div>
            </div>

            <svg viewBox={`0 0 ${curveW} ${curveH}`} className="w-full h-auto" role="img" aria-label="Linear versus decoupled headcount scaling curve">
              {[0.25, 0.5, 0.75, 1].map((r) => {
                const val = Math.round(maxHeadcount * r);
                const y = yAt(val);
                return (
                  <g key={r}>
                    <line x1={padL} y1={y} x2={curveW - padR} y2={y} stroke="#e2e8f0" strokeDasharray="3 3" />
                    <text x={padL - 6} y={y + 3} textAnchor="end" className="fill-slate-400 text-[10px] font-mono tabular-nums">
                      {val}
                    </text>
                  </g>
                );
              })}

              {/* Linear Line */}
              <polyline fill="none" stroke="#dc2626" strokeWidth="2" strokeDasharray="5 4" points={linearPoints} />

              {/* Decoupled Line */}
              <polyline fill="none" stroke="#059669" strokeWidth="2.75" points={decoupledPoints} className="transition-all duration-300" />

              {growthSteps.map((g, i) => {
                const fte = Math.max(10, Math.round(baseFte * g * decoupledMultiplier * 1.15));
                return (
                  <g key={g}>
                    <circle cx={xAt(i)} cy={yAt(fte)} r={3.5} className="fill-white stroke-emerald-600" strokeWidth={2} />
                    <text x={xAt(i)} y={curveH - 8} textAnchor="middle" className="fill-slate-500 text-[10px] font-mono tabular-nums">
                      {g.toFixed(1)}x Vol
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Interactive Automation Sliders */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50/70 border border-slate-200/80 rounded-lg p-4">
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <label htmlFor="deflect-slider" className="font-medium text-slate-700">
                  Self-Service Deflection
                </label>
                <span className="font-mono tabular-nums font-semibold text-emerald-700">
                  {params.deflectionRatePct}%
                </span>
              </div>
              <input
                id="deflect-slider"
                type="range"
                min={12}
                max={64}
                step={1}
                value={params.deflectionRatePct}
                onChange={(e) => onChange({ deflectionRatePct: Number(e.target.value) })}
                className="w-full accent-emerald-700 cursor-pointer"
              />
              <div className="flex justify-between text-[11px] text-slate-400 font-mono">
                <span>12% Baseline</span>
                <span>60% Target</span>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <label htmlFor="aht-slider" className="font-medium text-slate-700">
                  Workflow Automation AHT Cut
                </label>
                <span className="font-mono tabular-nums font-semibold text-sky-700">
                  -{params.automationAhtCutPct}%
                </span>
              </div>
              <input
                id="aht-slider"
                type="range"
                min={0}
                max={45}
                step={1}
                value={params.automationAhtCutPct}
                onChange={(e) => onChange({ automationAhtCutPct: Number(e.target.value) })}
                className="w-full accent-sky-700 cursor-pointer"
              />
              <div className="flex justify-between text-[11px] text-slate-400 font-mono">
                <span>0% Manual</span>
                <span>38% Target</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
