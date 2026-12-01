export type SectorId = 
  | 'banking'
  | 'equities'
  | 'bonds'
  | 'derivatives'
  | 'wealth'
  | 'forex';

export interface SectorMeta {
  id: SectorId;
  name: string;
  enName: string;
  badge: string;
  icon: string;
  tagline: string;
  macroTheme: string;
}

export interface DualMatrixTopic {
  id: string;
  sectorId: SectorId;
  title: string;
  shortSummary: string;
  theory: {
    title: string;
    modelName: string;
    coreMechanism: string;
    officialPromise: string;
    standardMetrics: { label: string; value: string }[];
    regulatoryFramework: string;
  };
  reality: {
    title: string;
    slangTerm: string;
    actualMechanism: string;
    darkPatterns: string[];
    hiddenMetrics: { label: string; value: string }[];
    survivalLaw: string;
  };
  dissonanceAnalysis: {
    coreContradiction: string;
    distortionFactor: string; // e.g., "信息差 450ms / 利率倒挂 140BP"
    victimGroup: string;
    rentSeekerGroup: string;
  };
}

export interface GameParticipant {
  entity: string;
  role: string;
  statedMotive: string; // 纸面冠冕理由
  actualIncentive: string; // 底层真实利益诱因
  hiddenRisk: string; // 承担的不对称隐性风险
  outcomeVerdict: '暴利收割' | '风险转嫁' | '终极买单' | '制度套利';
}

export type RiskTier = 'Tier 1 系统级风暴' | 'Tier 2 机构级暗涌' | 'Tier 3 交易级套利';
export type AnalyticalType = 'macro_systemic' | 'micro_arbitrage';

export interface DeepCaseDossier {
  id: string;
  sectorId: SectorId;
  code: string; // e.g. "CASE-BK-001"
  title: string;
  subtitle: string;
  involvedScale: string; // 涉案/运作规模
  riskCategory: string;
  riskTier?: RiskTier;
  analyticalType?: AnalyticalType;
  tags?: string[];
  timeframe: string;
  backgroundBrief: string;
  smokingGunEvidence?: string; // 核心击穿铁证（如密函、抽屉协议原件、资金穿透链流水等）
  
  // 纸面合规流程
  paperWorkflow: {
    step: number;
    title: string;
    desc: string;
    stamp: string;
  }[];

  // 黑箱底牌与利益输送
  blackboxUnderbelly: {
    step: number;
    title: string;
    desc: string;
    leakMechanism: string;
  }[];

  // 监管穿透审计铁证
  regulatoryAuditEvidence: {
    findingId: string;
    evidenceTitle: string;
    detailedEvidence: string;
    regulatoryArticle: string;
    penaltyResult: string;
  }[];

  // 各方博弈利益动因表
  gameTheoryMatrix: GameParticipant[];

  // 操盘手/稽查手记
  insiderNotes: string;
}

export interface ReadingModeState {
  lensPosition: number; // 0 to 100
  preset: 'theory' | 'dual' | 'reality';
  fontSize: 'sm' | 'base' | 'lg' | 'xl';
  soundEnabled: boolean;
  contrastHigh: boolean;
}
