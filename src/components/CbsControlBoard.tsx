import React, { useState } from 'react';
import { CbsWorkflowState, ExecutiveMetrics, SimulationParams, WorkflowId } from '../simulation/opsModel';
import { CheckCircle2, AlertTriangle, XCircle, ClipboardCheck } from 'lucide-react';

interface CbsControlBoardProps {
  params: SimulationParams;
  metrics: ExecutiveMetrics;
  onChange: (patch: Partial<SimulationParams>) => void;
}

export const CbsControlBoard: React.FC<CbsControlBoardProps> = ({
  params,
  metrics,
  onChange,
}) => {
  const [selectedId, setSelectedId] = useState<WorkflowId>('provisioning');
  const selectedWf: CbsWorkflowState =
    metrics.workflows.find((w) => w.id === selectedId) ?? metrics.workflows[0];

  const standardizedCount = metrics.workflows.filter((w) => w.standardWorkActive).length;

  const toggleWorkflow = (id: WorkflowId) => {
    onChange({
      cbsStandardWork: {
        ...params.cbsStandardWork,
        [id]: !params.cbsStandardWork[id],
      },
    });
  };

  const setAllStandardized = (active: boolean) => {
    onChange({
      cbsStandardWork: {
        provisioning: active,
        billing: active,
        api: active,
        sso: active,
      },
    });
  };

  return (
    <section className="bg-white border border-slate-200 rounded-xl p-6">
      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4 pb-5 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
            <span>02. Crane Business System (CBS) Controls</span>
            <span aria-hidden="true">·</span>
            <span>Lean Visual Management & PDCA</span>
            <span aria-hidden="true">·</span>
            <span>{standardizedCount}/4 Workflows Standardized</span>
          </div>
          <h2 className="text-xl font-semibold text-slate-900 tracking-tight">
            Replacing Tribal Knowledge with Standard Work & Daily Management
          </h2>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl">
            Every red KPI in the CBS Bowler triggers a structured 5-Why countermeasure and cross-training certification rather than individual heroics.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setAllStandardized(standardizedCount < 4)}
            className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              standardizedCount === 4
                ? 'bg-slate-200 text-slate-800 hover:bg-slate-300'
                : 'bg-slate-900 text-white hover:bg-slate-800'
            }`}
          >
            {standardizedCount === 4 ? 'Simulate Tribal Baseline' : 'Standardize All Workflows'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-5 items-stretch">
        {/* Left: CBS Bowler Scorecard Table */}
        <div className="lg:col-span-7 border border-slate-200 rounded-lg overflow-hidden flex flex-col justify-between">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500">
                  <th className="py-2.5 px-3.5 font-medium">Digital Delivery Stream</th>
                  <th className="py-2.5 px-3 font-medium text-right">SLA %</th>
                  <th className="py-2.5 px-3 font-medium text-right">Reopen %</th>
                  <th className="py-2.5 px-3 font-medium text-right">Cycle Time</th>
                  <th className="py-2.5 px-3 font-medium text-right">Backups</th>
                  <th className="py-2.5 px-3.5 font-medium text-right">CBS Status</th>
                </tr>
              </thead>
              <tbody>
                {metrics.workflows.map((wf) => {
                  const isSelected = wf.id === selectedWf.id;
                  return (
                    <tr
                      key={wf.id}
                      onClick={() => setSelectedId(wf.id)}
                      className={`border-b last:border-b-0 border-slate-100 cursor-pointer transition-colors ${
                        isSelected ? 'bg-sky-50/70' : 'hover:bg-slate-50'
                      }`}
                    >
                      <td className="py-3 px-3.5">
                        <div className="font-semibold text-slate-900">{wf.name}</div>
                        <div className="text-[11px] text-slate-500">Owner: {wf.owner}</div>
                      </td>
                      <td
                        className={`py-3 px-3 text-right font-mono tabular-nums font-semibold ${
                          wf.status === 'nominal'
                            ? 'text-emerald-700'
                            : wf.status === 'warning'
                            ? 'text-amber-700'
                            : 'text-red-700'
                        }`}
                      >
                        {wf.slaPct.toFixed(1)}%
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-700">
                        {wf.reopenRatePct.toFixed(1)}%
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-700">
                        {wf.cycleTimeHrs.toFixed(1)}h
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-700">
                        {wf.backupOwners}x
                      </td>
                      <td className="py-3 px-3.5 text-right">
                        <span
                          className={`inline-flex items-center justify-end gap-1 font-medium whitespace-nowrap ${
                            wf.status === 'nominal'
                              ? 'text-emerald-700'
                              : wf.status === 'warning'
                              ? 'text-amber-700'
                              : 'text-red-700'
                          }`}
                        >
                          {wf.status === 'nominal' && (
                            <>
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Nominal</span>
                            </>
                          )}
                          {wf.status === 'warning' && (
                            <>
                              <AlertTriangle className="w-3.5 h-3.5" />
                              <span>Variance</span>
                            </>
                          )}
                          {wf.status === 'critical' && (
                            <>
                              <XCircle className="w-3.5 h-3.5" />
                              <span>Breach</span>
                            </>
                          )}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Operating Rhythm Strip */}
          <div className="bg-slate-50 px-4 py-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
            <span className="font-medium text-slate-800">Daily Tiered Standup (15m) · Weekly Bowler · Monthly Kaizen</span>
            <span className="font-mono tabular-nums text-slate-500">
              Target SLA: ≥ 95.0% · Reopen ≤ 8.0%
            </span>
          </div>
        </div>

        {/* Right: Active PDCA Countermeasure Card */}
        <div className="lg:col-span-5 bg-slate-50/70 border border-slate-200/80 rounded-lg p-4 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-800">
                <ClipboardCheck className="w-4 h-4 text-sky-700" />
                <span>CBS PDCA Countermeasure Sheet</span>
              </span>
              <span className="text-xs font-mono text-slate-500">
                {selectedWf.standardWorkActive ? selectedWf.pdcaStage : 'Tribal / Ad-Hoc'}
              </span>
            </div>

            <div className="bg-white border border-slate-200 rounded-lg p-3.5 space-y-3 text-xs">
              <div>
                <div className="text-[11px] font-medium text-slate-500">Selected Stream</div>
                <div className="text-sm font-semibold text-slate-900 mt-0.5">{selectedWf.name}</div>
              </div>

              <div className="pt-2 border-t border-slate-100">
                <div className="text-[11px] font-medium text-slate-500">5-Why Root Cause Identified</div>
                <p className="text-slate-700 mt-0.5 leading-relaxed">{selectedWf.rootCause}</p>
              </div>

              <div className="pt-2 border-t border-slate-100">
                <div className="text-[11px] font-medium text-slate-500">Standard Work & Control Countermeasure</div>
                <p className="text-slate-700 mt-0.5 leading-relaxed">{selectedWf.countermeasure}</p>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 pt-2">
            <div className="text-xs text-slate-500">
              <span>Skill Matrix Depth: </span>
              <span className="font-mono font-semibold text-slate-900">
                {selectedWf.backupOwners} {selectedWf.backupOwners === 1 ? 'Single Point' : 'Certified Owners'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => toggleWorkflow(selectedWf.id)}
              className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedWf.standardWorkActive
                  ? 'bg-emerald-700 text-white hover:bg-emerald-800'
                  : 'bg-sky-700 text-white hover:bg-sky-800'
              }`}
            >
              {selectedWf.standardWorkActive ? 'Standard Work Active' : 'Apply Standard Work'}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
