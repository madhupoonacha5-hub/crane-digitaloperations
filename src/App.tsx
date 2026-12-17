import { useEffect, useMemo, useState } from 'react';
import {
  computeMetrics,
  getParamsForDay,
  PillarTab,
  SCENARIOS,
  ScenarioId,
  SimulationParams,
} from './simulation/opsModel';
import { SystemOverviewStage } from './components/SystemOverviewStage';
import { CapacityForecaster } from './components/CapacityForecaster';
import { CbsControlBoard } from './components/CbsControlBoard';
import { RaciRoutingVisualizer } from './components/RaciRoutingVisualizer';
import { CostToServeEngine } from './components/CostToServeEngine';
import { Play, Pause, RotateCcw, SkipForward } from 'lucide-react';

const INITIAL_PARAMS: SimulationParams = getParamsForDay(0, {
  day: 0,
  scenario: 'deal-surge',
  sopGateEnabled: false,
  flexBufferPct: 2,
  cbsStandardWork: {
    provisioning: false,
    billing: false,
    api: false,
    sso: false,
  },
  raciClean: false,
  engLoopEnabled: false,
  volumeGrowthMultiplier: 1.0,
  deflectionRatePct: 14,
  automationAhtCutPct: 4,
});

const NAV_TABS: Array<{ id: PillarTab; label: string }> = [
  { id: 'overview', label: 'Overview' },
  { id: 'capacity', label: 'Capacity' },
  { id: 'cbs', label: 'CBS Controls' },
  { id: 'raci', label: 'RACI & Eng' },
  { id: 'economics', label: 'Cost-to-Serve' },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<PillarTab>('overview');
  const [params, setParams] = useState<SimulationParams>(INITIAL_PARAMS);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);

  // Automated 90-day progression playback
  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setParams((prev) => {
        if (prev.day >= 90) {
          setIsPlaying(false);
          return prev;
        }
        const nextDay = Math.min(90, prev.day + 1.5);
        return getParamsForDay(nextDay, prev);
      });
    }, 180);

    return () => window.clearInterval(timer);
  }, [isPlaying]);

  const metrics = useMemo(() => computeMetrics(params), [params]);

  const handlePatch = (patch: Partial<SimulationParams>) => {
    setIsPlaying(false);
    setParams((prev) => ({ ...prev, ...patch }));
  };

  const handleDayScrub = (nextDay: number) => {
    setIsPlaying(false);
    setParams((prev) => getParamsForDay(nextDay, prev));
  };

  const handleScenarioChange = (scenario: ScenarioId) => {
    setParams((prev) => ({ ...prev, scenario }));
  };

  const handleTogglePlayback = () => {
    if (params.day >= 90 && !isPlaying) {
      setParams((prev) => getParamsForDay(0, prev));
      setIsPlaying(true);
    } else {
      setIsPlaying((p) => !p);
    }
  };

  const handleStepForward = () => {
    setIsPlaying(false);
    setParams((prev) => getParamsForDay(Math.min(90, prev.day + 15), prev));
  };

  const handleReset = () => {
    setIsPlaying(false);
    setParams((prev) => getParamsForDay(0, prev));
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Top Bar Contract: Exactly 3 zones separated by gap-8 */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-[1360px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('overview');
            }}
            className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            OpsFlow CBS
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            {NAV_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === tab.id
                    ? 'border-slate-900 text-slate-900 font-semibold'
                    : 'border-transparent hover:text-slate-900 hover:border-slate-300'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleTogglePlayback}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{isPlaying ? 'Pause Emulator' : params.day >= 90 ? 'Replay 90-Day Run' : 'Run Emulator'}</span>
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1 max-w-[1360px] w-full mx-auto px-6 py-6 space-y-6">
        {/* Mobile Tab Navigation */}
        <div className="flex md:hidden items-center gap-1 p-1 bg-slate-200/70 rounded-lg overflow-x-auto">
          {NAV_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === tab.id ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Hero / Emulator Control Deck */}
        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span>Interactive Operational Transformation Model</span>
                <span aria-hidden="true">·</span>
                <span>Synthetic Benchmark Telemetry</span>
                <span aria-hidden="true">·</span>
                <span>CBS & Lean Service Delivery</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight text-balance">
                From Reactive Firefighting to Non-Linear Digital Operations
              </h1>
              <p className="text-sm text-slate-600 leading-relaxed">
                Watch how introducing an S&OP capacity gate, CBS standard work, clean CS/Ops RACI lanes, and self-service deflection transforms unit economics across a simulated 90-day rollout.
              </p>
            </div>

            {/* Scenario Switcher & Transport Controls */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200/80">
                {(Object.keys(SCENARIOS) as ScenarioId[]).map((id) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => handleScenarioChange(id)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      params.scenario === id
                        ? 'bg-white text-slate-900 shadow-xs font-semibold'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {SCENARIOS[id].label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 90-Day Timeline Scrubber + Quick State Presets */}
          <div className="bg-slate-50 border border-slate-200/80 rounded-lg p-4 flex flex-col lg:flex-row lg:items-center gap-4">
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleReset}
                title="Reset to Day 0 Baseline"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white border border-slate-300 text-slate-700 rounded-md hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Day 0</span>
              </button>
              <button
                type="button"
                onClick={handleStepForward}
                title="Advance 15 Days"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white border border-slate-300 text-slate-700 rounded-md hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <SkipForward className="w-3.5 h-3.5" />
                <span>+15d</span>
              </button>
              <button
                type="button"
                onClick={() => handleDayScrub(90)}
                className="px-3 py-1.5 text-xs font-semibold bg-emerald-700 text-white rounded-md hover:bg-emerald-800 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Jump to Day 90
              </button>
            </div>

            <div className="flex-1 flex flex-col gap-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-700">
                  Transformation Timeline Scrubber
                </span>
                <span className="font-mono tabular-nums font-semibold text-slate-900">
                  Day {Math.round(params.day)} / 90
                </span>
              </div>
              <input
                type="range"
                aria-label="90-day transformation timeline scrubber"
                min={0}
                max={90}
                step={1}
                value={params.day}
                onChange={(e) => handleDayScrub(Number(e.target.value))}
                className="w-full accent-slate-900 cursor-pointer"
              />
              <div className="flex justify-between text-[11px] font-mono text-slate-500">
                <span>Day 0: Baseline</span>
                <span>Day 30: Stabilize & RACI</span>
                <span>Day 60: S&OP + CBS</span>
                <span>Day 90: Scaled Deflection</span>
              </div>
            </div>
          </div>

          {/* 4-Column Executive KPI Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-1">
            <div className="p-4 rounded-lg border border-slate-200 bg-white">
              <div className="text-xs text-slate-500">Cost per Ticket</div>
              <div className="mt-1 flex items-baseline justify-between">
                <span
                  className={`text-2xl font-bold font-mono tabular-nums ${
                    metrics.costPerTicket <= 18.5 ? 'text-emerald-700' : 'text-slate-900'
                  }`}
                >
                  ${metrics.costPerTicket.toFixed(2)}
                </span>
                <span className="text-xs font-mono tabular-nums text-slate-500">
                  vs ${metrics.baselineCostPerTicket.toFixed(2)} base
                </span>
              </div>
              <div className="text-xs text-slate-600 mt-1">
                {Math.round(((metrics.baselineCostPerTicket - metrics.costPerTicket) / metrics.baselineCostPerTicket) * 100)}% unit cost reduction
              </div>
            </div>

            <div className="p-4 rounded-lg border border-slate-200 bg-white">
              <div className="text-xs text-slate-500">Volume Deflection Rate</div>
              <div className="mt-1 flex items-baseline justify-between">
                <span
                  className={`text-2xl font-bold font-mono tabular-nums ${
                    metrics.deflectionPct >= 50 ? 'text-emerald-700' : 'text-slate-900'
                  }`}
                >
                  {metrics.deflectionPct}%
                </span>
                <span className="text-xs font-mono tabular-nums text-slate-500">
                  {metrics.deflectedTickets.toLocaleString()} deflected/mo
                </span>
              </div>
              <div className="text-xs text-slate-600 mt-1">
                Target benchmark: ~60% non-human resolution
              </div>
            </div>

            <div className="p-4 rounded-lg border border-slate-200 bg-white">
              <div className="text-xs text-slate-500">SLA Attainment</div>
              <div className="mt-1 flex items-baseline justify-between">
                <span
                  className={`text-2xl font-bold font-mono tabular-nums ${
                    metrics.slaAttainmentPct >= 95
                      ? 'text-emerald-700'
                      : metrics.slaAttainmentPct >= 86
                      ? 'text-amber-700'
                      : 'text-red-700'
                  }`}
                >
                  {metrics.slaAttainmentPct}%
                </span>
                <span className="text-xs font-mono tabular-nums text-slate-500">
                  {metrics.opsUtilizationPct}% Ops Util
                </span>
              </div>
              <div className="text-xs text-slate-600 mt-1">
                {metrics.slaAttainmentPct >= 95 ? 'Nominal within 78–84% target band' : 'Reactive queue saturation'}
              </div>
            </div>

            <div className="p-4 rounded-lg border border-slate-200 bg-white">
              <div className="text-xs text-slate-500">Scale Headcount Avoided</div>
              <div className="mt-1 flex items-baseline justify-between">
                <span className="text-2xl font-bold font-mono tabular-nums text-sky-700">
                  {metrics.headcountAvoided} FTEs
                </span>
                <span className="text-xs font-mono tabular-nums text-slate-500">
                  {metrics.requiredHeadcount} vs {metrics.linearHeadcountWithoutTransformation} linear
                </span>
              </div>
              <div className="text-xs text-slate-600 mt-1">
                Volume scaled {params.volumeGrowthMultiplier.toFixed(2)}x non-linearly
              </div>
            </div>
          </div>
        </section>

        {/* Active Emulator Workspace View */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <SystemOverviewStage
              params={params}
              metrics={metrics}
              onSelectPillar={setActiveTab}
            />
            <CapacityForecaster
              params={params}
              metrics={metrics}
              onChange={handlePatch}
              compact
            />
            <RaciRoutingVisualizer
              params={params}
              metrics={metrics}
              onChange={handlePatch}
            />
            <CbsControlBoard
              params={params}
              metrics={metrics}
              onChange={handlePatch}
            />
            <CostToServeEngine
              params={params}
              metrics={metrics}
              onChange={handlePatch}
            />
          </div>
        )}

        {activeTab === 'capacity' && (
          <CapacityForecaster
            params={params}
            metrics={metrics}
            onChange={handlePatch}
          />
        )}

        {activeTab === 'cbs' && (
          <CbsControlBoard
            params={params}
            metrics={metrics}
            onChange={handlePatch}
          />
        )}

        {activeTab === 'raci' && (
          <RaciRoutingVisualizer
            params={params}
            metrics={metrics}
            onChange={handlePatch}
          />
        )}

        {activeTab === 'economics' && (
          <CostToServeEngine
            params={params}
            metrics={metrics}
            onChange={handlePatch}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white mt-8">
        <div className="max-w-[1360px] mx-auto px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>OpsFlow CBS · Operational Transformation Emulator</span>
          <span>Simulated synthetic telemetry modeled for capacity, CBS lean controls, RACI routing, and unit-economics demonstration.</span>
        </div>
      </footer>
    </div>
  );
}
