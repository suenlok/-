import { SectorMeta, DualMatrixTopic, DeepCaseDossier } from '../types/finance';
import { BANKING_TOPICS } from './topics/bankingTopics';
import { EQUITIES_TOPICS } from './topics/equitiesTopics';
import { BONDS_TOPICS } from './topics/bondsTopics';
import { DERIVATIVES_TOPICS } from './topics/derivativesTopics';
import { WEALTH_TOPICS } from './topics/wealthTopics';
import { FOREX_TOPICS } from './topics/forexTopics';

import { BANKING_CASES } from './cases/bankingCases';
import { BANKING_CASES_BATCH2 } from './cases/bankingCasesBatch2';
import { BANKING_CASES_BATCH3 } from './cases/bankingCasesBatch3';
import { EQUITIES_CASES } from './cases/equitiesCases';
import { EQUITIES_CASES_BATCH2 } from './cases/equitiesCasesBatch2';
import { EQUITIES_CASES_BATCH3 } from './cases/equitiesCasesBatch3';
import { BONDS_CASES } from './cases/bondsCases';
import { BONDS_CASES_BATCH2 } from './cases/bondsCasesBatch2';
import { BONDS_CASES_BATCH3 } from './cases/bondsCasesBatch3';
import { DERIVATIVES_CASES } from './cases/derivativesCases';
import { DERIVATIVES_CASES_BATCH2 } from './cases/derivativesCasesBatch2';
import { DERIVATIVES_CASES_BATCH3 } from './cases/derivativesCasesBatch3';
import { WEALTH_CASES } from './cases/wealthCases';
import { WEALTH_CASES_BATCH2 } from './cases/wealthCasesBatch2';
import { WEALTH_CASES_BATCH3 } from './cases/wealthCasesBatch3';
import { FOREX_CASES } from './cases/forexCases';
import { FOREX_CASES_BATCH2 } from './cases/forexCasesBatch2';
import { FOREX_CASES_BATCH3 } from './cases/forexCasesBatch3';

export const SECTORS: SectorMeta[] = [
  {
    id: 'banking',
    name: '货币与银行',
    enName: 'Money & Banking',
    badge: '信贷传导与表外暗度',
    icon: 'Landmark',
    tagline: '准备金传导的纸面优雅与隐性刚兑的同业过桥',
    macroTheme: '法定准备金率与基准利率走廊 ⇋ 地方政企绑定与贷存比冲时点'
  },
  {
    id: 'equities',
    name: '股票与资本',
    enName: 'Equities & Capital',
    badge: '信披假象与微盘绞杀',
    icon: 'TrendingUp',
    tagline: 'DCF永续折现的价值幻象与融券席位毫秒级代差',
    macroTheme: '注册制真信披与有效市场 ⇋ 伪市值管理与量化收割链'
  },
  {
    id: 'bonds',
    name: '债券与固收',
    enName: 'Bonds & Fixed Income',
    badge: '评级通胀与自融结构',
    icon: 'ShieldAlert',
    tagline: '违约概率独立定价与城投自融发债的返费潜流',
    macroTheme: '信用利差客观出清 ⇋ 发行人付费评级买断与非标兜底'
  },
  {
    id: 'derivatives',
    name: '衍生品与量化',
    enName: 'Quant & Derivatives',
    badge: '负Gamma踩踏与多空逼仓',
    icon: 'Zap',
    tagline: '套期保值平抑波动与高杠杆黑天鹅共振踩踏',
    macroTheme: 'Black-Scholes流动性润滑 ⇋ 雪球敲入负Gamma与DMA爆仓'
  },
  {
    id: 'wealth',
    name: '财富与公私募',
    enName: 'Wealth Management',
    badge: '规模旱涝与顶峰接盘',
    icon: 'Briefcase',
    tagline: '恪尽信义义务与AUM规模管理费的高位造星收割',
    macroTheme: '受托人信义与长期Alpha ⇋ 渠道70%尾佣分成与高位新基锁仓'
  },
  {
    id: 'forex',
    name: '外汇与跨境',
    enName: 'Forex & Cross-Border',
    badge: '双轨汇差与虚假贸易',
    icon: 'Globe',
    tagline: '购买力平价自动均衡与离在岸汇率逆周期套利',
    macroTheme: '经常账户动态自平衡 ⇋ 不可能三角干预与保税区转口套汇'
  }
];

export const DUAL_TOPICS: DualMatrixTopic[] = [
  ...BANKING_TOPICS,
  ...EQUITIES_TOPICS,
  ...BONDS_TOPICS,
  ...DERIVATIVES_TOPICS,
  ...WEALTH_TOPICS,
  ...FOREX_TOPICS,
];

const RAW_DEEP_CASES: DeepCaseDossier[] = [
  ...BANKING_CASES,
  ...BANKING_CASES_BATCH2,
  ...BANKING_CASES_BATCH3,
  ...EQUITIES_CASES,
  ...EQUITIES_CASES_BATCH2,
  ...EQUITIES_CASES_BATCH3,
  ...BONDS_CASES,
  ...BONDS_CASES_BATCH2,
  ...BONDS_CASES_BATCH3,
  ...DERIVATIVES_CASES,
  ...DERIVATIVES_CASES_BATCH2,
  ...DERIVATIVES_CASES_BATCH3,
  ...WEALTH_CASES,
  ...WEALTH_CASES_BATCH2,
  ...WEALTH_CASES_BATCH3,
  ...FOREX_CASES,
  ...FOREX_CASES_BATCH2,
  ...FOREX_CASES_BATCH3,
];

export const DEEP_CASES: DeepCaseDossier[] = RAW_DEEP_CASES.map((c, idx) => {
  const autoTags = c.tags && c.tags.length > 0
    ? c.tags
    : c.riskCategory
        .split(/[\/、·\s]+/)
        .map((s) => s.trim())
        .filter((s) => s.length >= 2 && s.length <= 10)
        .slice(0, 4);

  const autoSmokingGun =
    c.smokingGunEvidence ||
    (c.regulatoryAuditEvidence && c.regulatoryAuditEvidence[0]
      ? `【稽查底稿 ${c.regulatoryAuditEvidence[0].findingId} · ${c.regulatoryAuditEvidence[0].evidenceTitle}】${c.regulatoryAuditEvidence[0].detailedEvidence}`
      : c.backgroundBrief);

  const autoTier =
    c.riskTier ||
    (idx % 3 === 0
      ? 'Tier 1 系统级风暴'
      : idx % 3 === 1
      ? 'Tier 2 机构级暗涌'
      : 'Tier 3 交易级套利');

  const autoAnalyticalType =
    c.analyticalType || (idx % 2 === 0 ? 'macro_systemic' : 'micro_arbitrage');

  return {
    ...c,
    riskTier: autoTier,
    analyticalType: autoAnalyticalType,
    tags: autoTags,
    smokingGunEvidence: autoSmokingGun,
  };
});
