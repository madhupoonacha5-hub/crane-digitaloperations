export type ScenarioId = 'deal-surge' | 'service-rollout' | 'bug-storm';

export type PillarTab = 'overview' | 'capacity' | 'cbs' | 'raci' | 'economics';

export interface ScenarioDefinition {
  id: ScenarioId;
  label: string;
  shortDesc: string;
  demandCurve: number[]; // 12 weekly demand indices (tickets)
  defectShare: number; // baseline share of repetitive product bugs
  onboardingLoad: number; // baseline onboarding surge factor
}

export const SCENARIOS: Record<ScenarioId, ScenarioDefinition> = {
  'deal-surge': {
    id: 'deal-surge',
    label: 'Enterprise Deal Surge',
    shortDesc: 'Sales closes +42% enterprise volume landing in Weeks 5–8.',
    demandCurve: [3200, 3350, 3400, 3600, 4850, 5200, 4950, 4400, 3900, 3800, 3750, 3700],
    defectShare: 0.22,
    onboardingLoad: 1.35,
  },
  'service-rollout': {
    id: 'service-rollout',
    label: 'New Online Service Rollout',
    shortDesc: 'Product ships a new digital portal with high provisioning and how-to volume.',
    demandCurve: [3100, 3200, 3500, 4300, 4700, 5100, 5050, 4600, 4200, 3950, 3800, 3650],
    defectShare: 0.26,
    onboardingLoad: 1.25,
  },
  'bug-storm': {
    id: 'bug-storm',
    label: 'Recurring Billing Defect',
    shortDesc: 'Invoice sync edge case drives repetitive manual Ops workarounds.',
    demandCurve: [3300, 3400, 3900, 4500, 4650, 4750, 4700, 4550, 4350, 4100, 3850, 3600],
    defectShare: 0.41,
    onboardingLoad: 1.1,
  },
};

export interface SimulationParams {
  day: number; // 0 to 90
  scenario: ScenarioId;
  sopGateEnabled: boolean;
  flexBufferPct: number; // 0 to 25
  cbsStandardWork: Record<WorkflowId, boolean>;
  raciClean: boolean;
  engLoopEnabled: boolean;
  volumeGrowthMultiplier: number; // 1.0 to 3.0
  deflectionRatePct: number; // 12 to 64
  automationAhtCutPct: number; // 0 to 45
}

export type WorkflowId = 'provisioning' | 'billing' | 'api' | 'sso';

export interface CbsWorkflowState {
  id: WorkflowId;
  name: string;
  owner: string;
  backupOwners: number;
  standardWorkActive: boolean;
  slaPct: number;
  reopenRatePct: number;
  cycleTimeHrs: number;
  status: 'nominal' | 'warning' | 'critical';
  rootCause: string;
  countermeasure: string;
  pdcaStage: string;
}

export interface WeeklyCapacityPoint {
  weekLabel: string;
  rawDemand: number;
  netAgentDemand: number;
  forecastCapacity: number;
  utilizationPct: number;
  slaPct: number;
  backlogTickets: number;
}

export interface ExecutiveMetrics {
  monthlyIncomingDemand: number;
  deflectedTickets: number;
  deflectionPct: number;
  humanHandledTickets: number;
  costPerTicket: number;
  baselineCostPerTicket: number;
  slaAttainmentPct: number;
  opsUtilizationPct: number;
  escalationPingPongPct: number;
  avoidableBugCostMonthly: number;
  requiredHeadcount: number;
  linearHeadcountWithoutTransformation: number;
  headcountAvoided: number;
  weeklySeries: WeeklyCapacityPoint[];
  workflows: CbsWorkflowState[];
}

export function getParamsForDay(day: number, prev: SimulationParams): SimulationParams {
  // Deterministic 90-day transformation progression used during automated playback
  const progress = Math.max(0, Math.min(90, day));
  const sopGateEnabled = progress >= 28;
  const raciClean = progress >= 18;
  const engLoopEnabled = progress >= 36;

  const cbsStandardWork: Record<WorkflowId, boolean> = {
    provisioning: progress >= 22,
    billing: progress >= 35,
    api: progress >= 48,
    sso: progress >= 56,
  };

  // Smoothly ramp deflection from 14% -> 60% and AHT automation from 4% -> 38%
  const tDeflect = Math.max(0, Math.min(1, (progress - 20) / 65));
  const deflectionRatePct = Math.round(14 + tDeflect * 46);

  const tAuto = Math.max(0, Math.min(1, (progress - 30) / 55));
  const automationAhtCutPct = Math.round(4 + tAuto * 34);

  const flexBufferPct = progress >= 25 ? 14 : 2;
  const volumeGrowthMultiplier = Number((1 + (progress / 90) * 1.1).toFixed(2));

  return {
    ...prev,
    day: progress,
    sopGateEnabled,
    flexBufferPct,
    cbsStandardWork,
    raciClean,
    engLoopEnabled,
    deflectionRatePct,
    automationAhtCutPct,
    volumeGrowthMultiplier,
  };
}

export function computeMetrics(params: SimulationParams): ExecutiveMetrics {
  const scenario = SCENARIOS[params.scenario];
  const deflectionRatio = params.deflectionRatePct / 100;
  const ahtEfficiency = 1 - params.automationAhtCutPct / 100;

  // Engineering feedback loop eliminates recurring product bugs over time
  const engDefectElimination = params.engLoopEnabled ? scenario.defectShare * 0.68 : 0;
  const effectiveInboundFactor = Math.max(0.45, 1 - engDefectElimination);

  // Compute 12-week capacity & demand series
  let runningBacklog = params.sopGateEnabled ? 40 : 280;
  const baseWeeklyCapacity = 2850;

  const weeklySeries: WeeklyCapacityPoint[] = scenario.demandCurve.map((baseDemand, idx) => {
    const scaledDemand = Math.round(baseDemand * params.volumeGrowthMultiplier * 0.72);
    const afterEngFix = Math.round(scaledDemand * effectiveInboundFactor);

    // Deflection strips out repetitive Tier-1 volume before hitting Ops floor
    const netAgentDemand = Math.round(afterEngFix * (1 - deflectionRatio));

    // If S&OP gate is active, capacity tracks forward demand 2 weeks ahead with flex pool
    const lookaheadIdx = Math.min(scenario.demandCurve.length - 1, idx + 2);
    const lookaheadDemand = Math.round(
      scenario.demandCurve[lookaheadIdx] *
        params.volumeGrowthMultiplier *
        0.72 *
        effectiveInboundFactor *
        (1 - deflectionRatio)
    );

    const flexMultiplier = 1 + params.flexBufferPct / 100;
    const forecastCapacity = params.sopGateEnabled
      ? Math.round(Math.max(baseWeeklyCapacity * 0.65, lookaheadDemand * 1.12) * (1 + (flexMultiplier - 1) * 0.4))
      : Math.round(baseWeeklyCapacity * 0.76 * (1 + (params.flexBufferPct / 100) * 0.25));

    const totalLoad = netAgentDemand + runningBacklog * 0.45;
    const utilizationPct = Math.min(138, Math.round((totalLoad / Math.max(1, forecastCapacity)) * 100));

    if (totalLoad > forecastCapacity) {
      runningBacklog = Math.min(2400, Math.round(runningBacklog + (totalLoad - forecastCapacity) * 0.75));
    } else {
      runningBacklog = Math.max(0, Math.round(runningBacklog - (forecastCapacity - totalLoad) * 0.85));
    }

    const slaPenalty = Math.max(0, utilizationPct - 86) * 0.72;
    const raciBonus = params.raciClean ? 3.5 : -4.5;
    const slaPct = Number(Math.max(58, Math.min(99.4, 96.2 - slaPenalty + raciBonus)).toFixed(1));

    return {
      weekLabel: `W${idx + 1}`,
      rawDemand: scaledDemand,
      netAgentDemand,
      forecastCapacity,
      utilizationPct,
      slaPct,
      backlogTickets: runningBacklog,
    };
  });

  const avgIncomingWeekly =
    weeklySeries.reduce((acc, w) => acc + w.rawDemand, 0) / weeklySeries.length;
  const monthlyIncomingDemand = Math.round(avgIncomingWeekly * 4.33);

  const avgNetWeekly =
    weeklySeries.reduce((acc, w) => acc + w.netAgentDemand, 0) / weeklySeries.length;
  const humanHandledTickets = Math.round(avgNetWeekly * 4.33);
  const deflectedTickets = Math.max(0, monthlyIncomingDemand - humanHandledTickets);
  const actualDeflectionPct = Math.round((deflectedTickets / Math.max(1, monthlyIncomingDemand)) * 100);

  // Unit economics: baseline ~$27.40/ticket, drops toward ~$13-$18 via deflection + AHT automation + RACI
  const baselineCostPerTicket = 27.4;
  const raciEfficiency = params.raciClean ? 0.91 : 1.04;
  const cbsCount = Object.values(params.cbsStandardWork).filter(Boolean).length;
  const cbsEfficiency = 1 - cbsCount * 0.025;

  // Blended cost per total demand ticket (including near-zero-cost deflected self-service)
  const humanCostPerTicket = 27.4 * ahtEfficiency * raciEfficiency * cbsEfficiency;
  const selfServiceUnitCost = 1.45;
  const blendedCost =
    (humanHandledTickets * humanCostPerTicket + deflectedTickets * selfServiceUnitCost) /
    Math.max(1, monthlyIncomingDemand);
  const costPerTicket = Number(Math.max(12.8, Math.min(31.5, blendedCost)).toFixed(2));

  const avgSla =
    weeklySeries.reduce((acc, w) => acc + w.slaPct, 0) / weeklySeries.length;
  const avgUtil =
    weeklySeries.reduce((acc, w) => acc + w.utilizationPct, 0) / weeklySeries.length;

  const escalationPingPongPct = params.raciClean
    ? Math.max(4, 11 - cbsCount * 1.5)
    : 38;

  const avoidableBugCostMonthly = Math.round(
    monthlyIncomingDemand * scenario.defectShare * (params.engLoopEnabled ? 0.32 : 1) * 24.5
  );

  // Headcount math (1 FTE handles ~210 tickets/mo at baseline AHT)
  const fteCapacityPerMonth = 210 / ahtEfficiency;
  const requiredHeadcount = Math.max(8, Math.round(humanHandledTickets / fteCapacityPerMonth));
  const linearHeadcountWithoutTransformation = Math.round((monthlyIncomingDemand * 0.88) / 210);
  const headcountAvoided = Math.max(0, linearHeadcountWithoutTransformation - requiredHeadcount);

  const workflowTemplates: Array<Omit<CbsWorkflowState, 'standardWorkActive' | 'slaPct' | 'reopenRatePct' | 'cycleTimeHrs' | 'status' | 'backupOwners'>> = [
    {
      id: 'provisioning',
      name: 'Enterprise Tenant Provisioning',
      owner: 'M. Patel (Lead)',
      rootCause: 'Manual CSV account setup causing configuration drift across regions.',
      countermeasure: 'Standardized pre-flight JSON validator + 1-click template provisioning.',
      pdcaStage: 'Act / Standardized',
    },
    {
      id: 'billing',
      name: 'Billing & Settlement Exceptions',
      owner: 'R. Chen (Specialist)',
      rootCause: 'Tribal credit-memo rules and missing invoice sync retries.',
      countermeasure: 'Automated webhook retry queue + tiered approval matrix SOP.',
      pdcaStage: 'Check / Verified',
    },
    {
      id: 'api',
      name: 'API & Webhook Integrations',
      owner: 'S. Alvarez (Tech Ops)',
      rootCause: 'Unstructured Slack escalations to Engineering lacking payload logs.',
      countermeasure: 'Mandatory diagnostic bundle template + self-serve sandbox tester.',
      pdcaStage: 'Do / Pilot Active',
    },
    {
      id: 'sso',
      name: 'SSO & Role Access Changes',
      owner: 'K. Okafor (Ops)',
      rootCause: 'Single-person SAML expertise creating 48-hour queue bottlenecks.',
      countermeasure: 'Cross-trained 3 backups via skill matrix + guided admin SAML wizard.',
      pdcaStage: 'Plan / Root Cause',
    },
  ];

  const workflows: CbsWorkflowState[] = workflowTemplates.map((wf, i) => {
    const active = params.cbsStandardWork[wf.id];
    const baseSla = [76.4, 71.2, 68.5, 79.1][i];
    const baseReopen = [29.0, 34.5, 38.2, 24.0][i];
    const baseCycle = [18.4, 26.2, 31.5, 14.8][i];

    const slaPct = active ? Number((96.8 + (i % 2) * 1.4).toFixed(1)) : baseSla;
    const reopenRatePct = active ? Number((6.2 + i * 0.7).toFixed(1)) : baseReopen;
    const cycleTimeHrs = active ? Number((baseCycle * 0.28).toFixed(1)) : baseCycle;
    const status: CbsWorkflowState['status'] = active
      ? 'nominal'
      : baseSla < 72
      ? 'critical'
      : 'warning';

    return {
      ...wf,
      standardWorkActive: active,
      backupOwners: active ? 3 : 1,
      slaPct,
      reopenRatePct,
      cycleTimeHrs,
      status,
    };
  });

  return {
    monthlyIncomingDemand,
    deflectedTickets,
    deflectionPct: actualDeflectionPct,
    humanHandledTickets,
    costPerTicket,
    baselineCostPerTicket,
    slaAttainmentPct: Number(avgSla.toFixed(1)),
    opsUtilizationPct: Math.round(avgUtil),
    escalationPingPongPct: Number(escalationPingPongPct.toFixed(1)),
    avoidableBugCostMonthly,
    requiredHeadcount,
    linearHeadcountWithoutTransformation,
    headcountAvoided,
    weeklySeries,
    workflows,
  };
}
