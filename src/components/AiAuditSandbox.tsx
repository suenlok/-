import React, { useState } from 'react';
import {
  Send,
  ShieldAlert,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import { SectorId } from '../types/finance';
import { hapticSound } from '../utils/audio';

interface AiAuditSandboxProps {
  currentSectorId: SectorId;
}

interface AuditResult {
  subjectName: string;
  dissonanceDelta: string;
  paperCompliance: {
    modelName: string;
    officialDescription: string;
    complianceStamps: string[];
  };
  blackboxReality: {
    slangCode: string;
    hiddenMechanism: string;
    rentExtractionSteps: string[];
    insiderLaw: string;
  };
  auditEvidence: {
    keySmokingGun: string;
    violatedArticle: string;
    auditConclusion: string;
  };
  gameParticipants: {
    entity: string;
    role: string;
    statedMotive: string;
    actualIncentive: string;
    hiddenRisk: string;
    outcomeVerdict: string;
  }[];
}

const PRESET_SCENARIOS = [
  {
    title: '城商行买断转贴现与表外过桥隐匿信贷',
    sector: 'banking',
    desc: '季末考核临近，将高危城投项目贷款借道农商行转贴现票据出表',
  },
  {
    title: '大股东质押兜底与游资高送转掩护减持',
    sector: 'equities',
    desc: '大股东股票质押率95%，联合私募签署抽屉保底协议并炒作题材',
  },
  {
    title: '城投弱资质结构化自融发债私下返费80BP',
    sector: 'bonds',
    desc: '自出30%劣后认购自身债券，私下通过海外咨询公司支付认购返点',
  },
  {
    title: '雪球期权集中敲入与券商负Gamma机械砸盘',
    sector: 'derivatives',
    desc: '挂钩指数逼近敲入线，做市商自动化算法集中做空股指期货引发踩踏',
  },
  {
    title: '公募基金顶峰造星与三年封闭期高位接盘',
    sector: 'wealth',
    desc: '牛市泡沫顶峰天量发行封闭基金，管理费旱涝保收并高位接盘老基金',
  },
  {
    title: '保税区报废芯片一日游转口套取离在岸汇差',
    sector: 'forex',
    desc: '利用集装箱报废电路板反复出入关，刷出数十亿美元开立远期信用证套汇',
  },
];

export const AiAuditSandbox: React.FC<AiAuditSandboxProps> = ({ currentSectorId }) => {
  const [subjectInput, setSubjectInput] = useState<string>('');
  const [backgroundInput, setBackgroundInput] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [result, setResult] = useState<AuditResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleRunAudit = async (customSubject?: string, customBg?: string) => {
    const targetSubject = customSubject || subjectInput;
    if (!targetSubject.trim()) return;

    setIsLoading(true);
    setErrorMsg(null);
    hapticSound.playDetentClick('reality');

    try {
      const res = await fetch('/api/audit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject: targetSubject,
          sector: currentSectorId,
          background: customBg || backgroundInput,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || '穿透审计执行失败');
      }

      const auditData: AuditResult = await res.json();
      setResult(auditData);
      hapticSound.playPageTurn();
    } catch (err: unknown) {
      const e = err as Error;
      setErrorMsg(e.message || '网络连接或审计模型解析超时');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectPreset = (preset: typeof PRESET_SCENARIOS[0]) => {
    setSubjectInput(preset.title);
    setBackgroundInput(preset.desc);
    handleRunAudit(preset.title, preset.desc);
  };

  return (
    <div className="space-y-6">
      {/* Editorial Workbench Introduction & Presets */}
      <div className="p-5 sm:p-6 rounded-xl bg-white border border-stone-200 space-y-4">
        <div className="space-y-1.5">
          <div className="text-xs font-mono uppercase tracking-wider text-[#78350F]">
            Investigative Audit Workbench
          </div>
          <h2 className="font-serif-sc text-xl sm:text-2xl font-bold text-stone-900 tracking-tight">
            穿透式审计工作台 · 交易结构双轨解码
          </h2>
          <p className="text-xs sm:text-sm text-stone-600 leading-relaxed font-serif-sc max-w-3xl">
            输入任意金融交易结构、非标资管产品或市场操作手法。系统将同步从「纸面合规辞令」与「底层黑箱暗流」双轨展开交叉推演，定位利益漏损节点与监管红线。
          </p>
        </div>

        <div className="pt-3 border-t border-stone-200 space-y-2">
          <div className="text-xs font-semibold text-stone-600">
            典型实操剧本一键载入：
          </div>
          <div className="flex flex-wrap gap-2">
            {PRESET_SCENARIOS.map((p, i) => (
              <button
                key={i}
                onClick={() => handleSelectPreset(p)}
                className="text-xs text-stone-700 hover:text-stone-900 bg-[#F3EFE6] hover:bg-stone-200/80 px-3 py-1.5 rounded-lg border border-stone-300/70 transition-colors"
              >
                {p.title}
              </button>
            ))}
          </div>
        </div>

        {/* Input Form */}
        <div className="pt-4 border-t border-stone-200 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                待审计金融模式 / 产品名称 / 交易结构
              </label>
              <input
                type="text"
                value={subjectInput}
                onChange={(e) => setSubjectInput(e.target.value)}
                placeholder="例如：民营上市公司大股东高比例质押 + 定增引入私募..."
                className="w-full h-11 px-3.5 rounded-lg bg-[#FBF9F5] border border-stone-300 text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:border-stone-900 transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                背景补充（可选：涉案机构、操作动机、资金体量）
              </label>
              <input
                type="text"
                value={backgroundInput}
                onChange={(e) => setBackgroundInput(e.target.value)}
                placeholder="例如：城投公司无流动资金偿还到期项目贷款，银行需保住五级分类..."
                className="w-full h-11 px-3.5 rounded-lg bg-[#FBF9F5] border border-stone-300 text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:border-stone-900 transition-colors"
              />
            </div>
          </div>

          <div className="flex items-center justify-between gap-4">
            <p className="text-xs text-stone-500 hidden sm:block">
              支持自动反推纸面备案模型、抽屉协议链条、违反法条及多方博弈终局。
            </p>
            <button
              onClick={() => handleRunAudit()}
              disabled={isLoading || !subjectInput.trim()}
              className="min-h-[42px] px-6 py-2 rounded-lg bg-stone-900 hover:bg-stone-800 text-[#FBF9F5] font-medium text-xs flex items-center justify-center gap-2 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 ml-auto"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>正在生成四维穿透审计底稿...</span>
                </>
              ) : (
                <>
                  <Send className="w-3.5 h-3.5" />
                  <span>启动双轨穿透审计</span>
                </>
              )}
            </button>
          </div>

          {errorMsg && (
            <div className="p-3 rounded-lg bg-[#FDF8F5] border border-[#E6C8BE] text-xs text-[#9A3412] flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}
        </div>
      </div>

      {/* Audit Result Display */}
      {result && (
        <div className="rounded-xl border border-stone-200 bg-white p-5 sm:p-7 space-y-6">
          {/* Header */}
          <div className="pb-4 border-b border-stone-200 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
            <div className="space-y-1">
              <span className="text-xs font-mono uppercase tracking-wider text-[#78350F]">
                穿透审计核查报告
              </span>
              <h3 className="font-serif-sc text-xl font-bold text-stone-900 tracking-tight">
                {result.subjectName}
              </h3>
            </div>
            <div className="text-xs font-mono font-semibold text-[#9A3412]">
              制度扭曲温差：{result.dissonanceDelta}
            </div>
          </div>

          {/* Dual Columns: Paper vs Reality */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
            {/* Pillar 1: 纸面合规包装 */}
            <div className="p-5 rounded-lg bg-[#FBF9F5] border border-stone-200 space-y-3 flex flex-col justify-between">
              <div className="space-y-2.5">
                <div className="text-xs font-bold tracking-wider text-[#1E3A8A] pb-2 border-b border-stone-200">
                  01. 纸面合规包装
                </div>
                <div className="font-serif-sc text-base font-bold text-stone-900">
                  {result.paperCompliance.modelName}
                </div>
                <p className="text-xs sm:text-sm text-stone-700 leading-relaxed font-serif-sc">
                  {result.paperCompliance.officialDescription}
                </p>
              </div>
              <div className="pt-3 border-t border-stone-200/80 text-xs text-stone-500">
                合规形式背书：{result.paperCompliance.complianceStamps.join(' · ')}
              </div>
            </div>

            {/* Pillar 2: 潜规则暗流 */}
            <div className="p-5 rounded-lg bg-[#FAF6F0] border border-[#E6DCD2] space-y-3 flex flex-col justify-between">
              <div className="space-y-2.5">
                <div className="text-xs font-bold tracking-wider text-[#9A3412] pb-2 border-b border-[#E6DCD2]">
                  02. 潜规则与黑箱暗流
                </div>
                <div className="font-serif-sc text-base font-bold text-stone-900">
                  业内暗话：{result.blackboxReality.slangCode}
                </div>
                <p className="text-xs sm:text-sm text-stone-800 leading-relaxed font-serif-sc">
                  {result.blackboxReality.hiddenMechanism}
                </p>
              </div>
              <div className="pt-3 border-t border-[#E6DCD2] space-y-1.5">
                {result.blackboxReality.rentExtractionSteps.map((step, idx) => (
                  <div key={idx} className="text-xs text-stone-800 flex items-start gap-2">
                    <span className="font-mono font-bold text-[#9A3412] tabular-nums">
                      0{idx + 1}.
                    </span>
                    <span>{step}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Pillar 3: 监管审计铁证与法条 */}
          <div className="p-5 rounded-lg bg-[#FDF8F5] border border-[#E6C8BE] space-y-2">
            <div className="text-xs font-bold tracking-wider text-[#9A3412]">
              03. 穿透稽查铁证与违法红线
            </div>
            <p className="text-xs sm:text-sm text-stone-800 leading-relaxed font-serif-sc">
              <strong className="text-stone-900">现场物证查验：</strong>{' '}
              {result.auditEvidence.keySmokingGun}
            </p>
            <div className="text-xs text-stone-700 pt-1">
              <span className="font-semibold text-stone-900">违反法条：</span>{' '}
              <span className="font-mono">{result.auditEvidence.violatedArticle}</span>
            </div>
            <div className="text-xs font-semibold text-[#9A3412]">
              稽查定性：{result.auditEvidence.auditConclusion}
            </div>
          </div>

          {/* Pillar 4: 博弈利益动因表 */}
          <div className="p-5 rounded-lg bg-[#FBF9F5] border border-stone-200 space-y-3">
            <div className="text-xs font-bold tracking-wider text-stone-900 pb-2 border-b border-stone-200">
              04. 各方博弈动因全景表
            </div>
            <div className="divide-y divide-stone-200">
              {result.gameParticipants.map((gp, idx) => (
                <div
                  key={idx}
                  className="py-3 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 text-xs"
                >
                  <div className="space-y-0.5">
                    <div className="font-bold text-stone-900 flex items-baseline gap-2">
                      <span>{gp.entity}</span>
                      <span className="text-stone-400">·</span>
                      <span className="text-stone-500 font-mono">{gp.role}</span>
                    </div>
                    <div className="text-stone-600">
                      <span className="text-[#78350F] font-medium">真实利益诱因：</span>
                      {gp.actualIncentive}
                    </div>
                  </div>
                  <span className="font-mono font-bold text-[#9A3412] shrink-0">
                    {gp.outcomeVerdict}
                  </span>
                </div>
              ))}
            </div>

            <blockquote className="mt-3 p-3.5 rounded bg-[#F3EFE6] text-xs italic text-stone-800 font-serif-sc">
              {result.blackboxReality.insiderLaw}
            </blockquote>
          </div>

          {/* Reset */}
          <div className="flex justify-end">
            <button
              onClick={() => {
                setResult(null);
                setSubjectInput('');
                setBackgroundInput('');
                hapticSound.playDetentClick('tick');
              }}
              className="min-h-[38px] flex items-center gap-1.5 text-xs font-medium text-stone-600 hover:text-stone-900 px-3 py-1.5 rounded-lg hover:bg-stone-100 transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>清空并审计新标的</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
