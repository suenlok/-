import React, { useState } from 'react';
import {
  Bookmark,
  Share2,
  CheckCircle2,
  ShieldAlert,
} from 'lucide-react';
import { DeepCaseDossier, GameParticipant, RiskTier } from '../types/finance';
import { hapticSound } from '../utils/audio';

interface CaseDossierViewProps {
  dossier: DeepCaseDossier;
  isSaved: boolean;
  onToggleSave: () => void;
  fontSizeClass?: string;
  onTagClick?: (tag: string) => void;
}

export const CaseDossierView: React.FC<CaseDossierViewProps> = ({
  dossier,
  isSaved,
  onToggleSave,
  fontSizeClass = 'text-sm',
  onTagClick,
}) => {
  const [activeSection, setActiveSection] = useState<'paper' | 'blackbox' | 'evidence' | 'game'>('paper');
  const [copied, setCopied] = useState<boolean>(false);

  const handleShare = () => {
    const textToCopy = `【市场双棱镜 · 深度案卷穿透】\n案卷编号：${dossier.code}\n${dossier.title}\n涉案/运作规模：${dossier.involvedScale}\n【核心穿透铁证】${dossier.smokingGunEvidence}\n操盘手与稽查手记：${dossier.insiderNotes}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      hapticSound.playDetentClick('tick');
    }
  };

  const getVerdictStyle = (verdict: GameParticipant['outcomeVerdict']) => {
    switch (verdict) {
      case '暴利收割':
        return 'text-[#14532D] font-bold';
      case '风险转嫁':
        return 'text-[#78350F] font-bold';
      case '终极买单':
        return 'text-[#9A3412] font-bold';
      case '制度套利':
        return 'text-[#1E3A8A] font-bold';
      default:
        return 'text-stone-700 font-semibold';
    }
  };

  const getRiskTierText = (tier?: RiskTier) => {
    if (tier?.includes('Tier 1')) return 'Tier 1 系统级风暴';
    if (tier?.includes('Tier 2')) return 'Tier 2 机构级暗涌';
    return 'Tier 3 交易级套利';
  };

  return (
    <article className="rounded-xl border border-stone-200 bg-white overflow-hidden">
      {/* Editorial Dossier Masthead */}
      <div className="p-5 sm:p-7 bg-[#FBF9F5] border-b border-stone-200">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-2 flex-1 min-w-0">
            {/* Unboxed Metadata Line */}
            <div className="flex items-center flex-wrap gap-2 text-xs text-stone-500">
              <span className="font-mono font-bold text-[#9A3412] tabular-nums">
                {dossier.code}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-semibold text-stone-700">
                {getRiskTierText(dossier.riskTier)}
              </span>
              <span aria-hidden="true">·</span>
              <span className="text-stone-600">
                {dossier.analyticalType === 'macro_systemic' ? '宏观系统危机' : '微观套利暗门'}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono text-stone-500 tabular-nums">
                {dossier.timeframe}
              </span>
              <span aria-hidden="true">·</span>
              <span className="text-[#78350F] font-medium">
                {dossier.riskCategory}
              </span>
            </div>

            <h2 className="font-serif-sc text-xl sm:text-2xl font-bold text-stone-900 tracking-tight leading-snug">
              {dossier.title}
            </h2>

            <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
              {dossier.subtitle}
            </p>

            {/* Clean inline index keywords */}
            {dossier.tags && dossier.tags.length > 0 && (
              <div className="flex items-center flex-wrap gap-3 pt-1 text-xs">
                <span className="text-stone-400">索引词：</span>
                {dossier.tags.map((tag) => (
                  <button
                    key={tag}
                    onClick={() => onTagClick?.(tag)}
                    className="font-mono text-stone-600 hover:text-[#9A3412] underline decoration-stone-300 hover:decoration-[#9A3412] underline-offset-4 transition-colors"
                  >
                    #{tag}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Share & Bookmark */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={handleShare}
              title="复制案卷要旨与核心铁证"
              className="w-9 h-9 flex items-center justify-center text-stone-500 hover:text-stone-900 hover:bg-stone-200/60 rounded-lg transition-colors"
            >
              <Share2 className="w-4 h-4" />
            </button>
            <button
              onClick={() => {
                onToggleSave();
                hapticSound.playDetentClick('tick');
              }}
              title={isSaved ? '取消收藏案卷' : '收藏此案卷'}
              className={`w-9 h-9 flex items-center justify-center rounded-lg border transition-colors ${
                isSaved
                  ? 'text-[#9A3412] bg-amber-50 border-amber-300/80'
                  : 'text-stone-500 border-transparent hover:text-stone-900 hover:bg-stone-200/60'
              }`}
            >
              <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
            </button>
          </div>
        </div>

        {copied && (
          <div className="mt-3 text-xs text-[#14532D] font-medium flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>案卷要旨与核心铁证已复制到剪贴板</span>
          </div>
        )}

        {/* Scale & Background Abstract */}
        <div className="mt-5 p-4 rounded-lg bg-white border border-stone-200 space-y-2.5 text-xs">
          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 pb-2 border-b border-stone-200/80">
            <span className="text-stone-500 font-semibold">涉案与资金运作规模</span>
            <span className="font-mono text-sm font-bold text-[#9A3412] tabular-nums">
              {dossier.involvedScale}
            </span>
          </div>
          <p className={`text-stone-700 leading-relaxed font-serif-sc ${fontSizeClass}`}>
            {dossier.backgroundBrief}
          </p>
        </div>

        {/* Smoking Gun Archival Callout */}
        {dossier.smokingGunEvidence && (
          <div className="mt-4 p-4 rounded-lg bg-[#FDF8F5] border border-[#E6C8BE] space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold tracking-wider text-[#9A3412]">
                核心穿透物证 · 原始底单与查核记录
              </span>
              <span className="font-mono text-[11px] text-stone-500">SMOKING GUN</span>
            </div>
            <p className="text-xs sm:text-sm text-stone-800 leading-relaxed font-serif-sc italic">
              {dossier.smokingGunEvidence}
            </p>
          </div>
        )}
      </div>

      {/* 4-Stage Editorial Section Navigation */}
      <div className="border-b border-stone-200 bg-[#F4F1EA] px-4 sm:px-7">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {(
            [
              { id: 'paper', label: '01. 纸面合规流程' },
              { id: 'blackbox', label: '02. 黑箱操作底牌' },
              { id: 'evidence', label: '03. 监管穿透铁证' },
              { id: 'game', label: '04. 多方博弈图谱' },
            ] as const
          ).map((tab) => {
            const isActive = activeSection === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveSection(tab.id);
                  hapticSound.playDetentClick('tick');
                }}
                className={`py-3.5 text-xs sm:text-sm border-b-2 transition-colors whitespace-nowrap text-center ${
                  isActive
                    ? 'border-stone-900 text-stone-900 font-bold'
                    : 'border-transparent text-stone-500 hover:text-stone-900 font-medium'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Section Content Body */}
      <div className="p-5 sm:p-7 space-y-6">
        {/* Section 1: 纸面合规流程 */}
        {activeSection === 'paper' && (
          <div className="space-y-4">
            <div className="flex items-baseline justify-between text-xs pb-2.5 border-b border-stone-200">
              <span className="font-bold text-[#1E3A8A] tracking-wider">
                公开备案文件与标准审查路线图
              </span>
              <span className="text-stone-500 font-mono">100% 形式合规表象</span>
            </div>

            <div className="divide-y divide-stone-200">
              {dossier.paperWorkflow.map((item) => (
                <div key={item.step} className="py-4 first:pt-1 last:pb-1 flex items-start gap-4">
                  <span className="font-mono text-sm font-bold text-[#1E3A8A] tabular-nums shrink-0 pt-0.5">
                    0{item.step}.
                  </span>
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                      <h3 className="font-serif-sc text-base font-bold text-stone-900">
                        {item.title}
                      </h3>
                      <span className="text-xs font-mono text-[#1E3A8A]">
                        备案凭证：{item.stamp}
                      </span>
                    </div>
                    <p className={`text-stone-700 leading-relaxed font-serif-sc ${fontSizeClass}`}>
                      {item.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Section 2: 黑箱操作底牌 */}
        {activeSection === 'blackbox' && (
          <div className="space-y-4">
            <div className="flex items-baseline justify-between text-xs pb-2.5 border-b border-stone-200">
              <span className="font-bold text-[#9A3412] tracking-wider">
                隐匿抽屉协议与地下资金穿透流
              </span>
              <span className="text-stone-500 font-mono">实质违规 · 影子套利</span>
            </div>

            <div className="grid gap-4">
              {dossier.blackboxUnderbelly.map((item) => (
                <div
                  key={item.step}
                  className="p-4 sm:p-5 rounded-lg bg-[#FAF6F0] border border-[#E6DCD2] space-y-2.5"
                >
                  <div className="flex items-baseline gap-2.5">
                    <span className="font-mono text-sm font-bold text-[#9A3412] tabular-nums">
                      0{item.step}.
                    </span>
                    <h3 className="font-serif-sc text-base font-bold text-stone-900">
                      {item.title}
                    </h3>
                  </div>

                  <p className={`text-stone-800 leading-relaxed font-serif-sc ${fontSizeClass}`}>
                    {item.desc}
                  </p>

                  <div className="pt-2.5 border-t border-[#E6DCD2] flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 text-xs">
                    <span className="text-stone-500">利益漏损与套利机制：</span>
                    <span className="font-mono font-semibold text-[#9A3412]">
                      {item.leakMechanism}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Section 3: 监管穿透铁证 */}
        {activeSection === 'evidence' && (
          <div className="space-y-4">
            <div className="flex items-baseline justify-between text-xs pb-2.5 border-b border-stone-200">
              <span className="font-bold text-[#9A3412] tracking-wider">
                监管穿透查实取证与现场稽查底稿
              </span>
              <span className="text-stone-500 font-mono">确凿物证 · 问责立案</span>
            </div>

            <div className="grid gap-4">
              {dossier.regulatoryAuditEvidence.map((ev) => (
                <div
                  key={ev.findingId}
                  className="p-4 sm:p-5 rounded-lg bg-[#FBF9F5] border border-stone-200 space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 pb-2 border-b border-stone-200/80">
                    <span className="font-serif-sc text-base font-bold text-stone-900">
                      {ev.evidenceTitle}
                    </span>
                    <span className="font-mono text-xs font-semibold text-[#9A3412] tabular-nums">
                      卷宗号：{ev.findingId}
                    </span>
                  </div>

                  <p className={`text-stone-800 leading-relaxed font-serif-sc ${fontSizeClass}`}>
                    {ev.detailedEvidence}
                  </p>

                  <div className="p-3 rounded bg-[#F3EFE6] text-xs space-y-1.5">
                    <div className="text-stone-700">
                      <span className="font-semibold text-stone-900">违反法条：</span>
                      <span className="font-mono">{ev.regulatoryArticle}</span>
                    </div>
                    <div className="text-[#9A3412] font-semibold flex items-start gap-1.5">
                      <ShieldAlert className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      <span>处罚与问责结论：{ev.penaltyResult}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Section 4: 多方博弈矩阵 */}
        {activeSection === 'game' && (
          <div className="space-y-4">
            <div className="flex items-baseline justify-between text-xs pb-2.5 border-b border-stone-200">
              <span className="font-bold text-stone-900 tracking-wider">
                各方博弈利益动因全景矩阵
              </span>
              <span className="text-stone-500 font-mono">零和博弈 · 风险转嫁图谱</span>
            </div>

            <div className="grid gap-4">
              {dossier.gameTheoryMatrix.map((item, idx) => (
                <div
                  key={idx}
                  className="p-4 sm:p-5 rounded-lg bg-[#FBF9F5] border border-stone-200 space-y-3"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2 pb-2 border-b border-stone-200">
                    <div className="flex items-baseline gap-2">
                      <h3 className="font-serif-sc text-base font-bold text-stone-900">
                        {item.entity}
                      </h3>
                      <span className="text-xs text-stone-400" aria-hidden="true">·</span>
                      <span className="text-xs font-mono text-stone-600">{item.role}</span>
                    </div>
                    <span className={`text-xs font-mono ${getVerdictStyle(item.outcomeVerdict)}`}>
                      终局定性：{item.outcomeVerdict}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="p-3 rounded bg-white border border-stone-200/80 space-y-1">
                      <div className="text-stone-500 font-semibold">纸面声称动机</div>
                      <p className="text-stone-700 leading-relaxed">{item.statedMotive}</p>
                    </div>

                    <div className="p-3 rounded bg-[#FAF6F0] border border-[#E6DCD2] space-y-1">
                      <div className="text-[#78350F] font-semibold">真实利益诱因</div>
                      <p className="text-stone-900 font-medium leading-relaxed">
                        {item.actualIncentive}
                      </p>
                    </div>
                  </div>

                  <div className="text-xs text-stone-700 pt-1">
                    <span className="font-semibold text-[#9A3412]">隐性不对称风险：</span>
                    <span>{item.hiddenRisk}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Editorial Pull Quote: Investigator Notes */}
        <div className="pt-4 border-t border-stone-200">
          <div className="p-4 sm:p-5 rounded-lg bg-[#F3EFE6] border border-stone-200/90 space-y-1.5">
            <div className="text-xs font-bold tracking-wider text-[#78350F]">
              操盘手与一线稽查手记
            </div>
            <p className="text-xs sm:text-sm text-stone-800 leading-relaxed font-serif-sc italic">
              {dossier.insiderNotes}
            </p>
          </div>
        </div>
      </div>
    </article>
  );
};
