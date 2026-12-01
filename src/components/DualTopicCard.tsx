import React, { useState } from 'react';
import { Bookmark, ChevronDown, ChevronUp, ArrowRight } from 'lucide-react';
import { DualMatrixTopic } from '../types/finance';
import { hapticSound } from '../utils/audio';

export type CardViewMode = 'dual' | 'theory' | 'reality';

interface DualTopicCardProps {
  topic: DualMatrixTopic;
  index?: number;
  isSaved: boolean;
  onToggleSave: () => void;
  onNavigateToCase?: () => void;
  fontSizeClass?: string;
}

export const DualTopicCard: React.FC<DualTopicCardProps> = ({
  topic,
  index,
  isSaved,
  onToggleSave,
  onNavigateToCase,
  fontSizeClass = 'text-sm',
}) => {
  const [isExpanded, setIsExpanded] = useState<boolean>(true);
  const [viewMode, setViewMode] = useState<CardViewMode>('dual');

  const showTheory = viewMode === 'dual' || viewMode === 'theory';
  const showReality = viewMode === 'dual' || viewMode === 'reality';

  const formattedIndex =
    typeof index === 'number' ? String(index + 1).padStart(2, '0') : null;

  return (
    <article
      id={topic.id}
      className="scroll-mt-20 bg-white border border-stone-200 rounded-xl overflow-hidden transition-colors"
    >
      {/* Card Header */}
      <div className="p-5 sm:p-6 border-b border-stone-200/80 bg-[#FBF9F5]/60">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-1.5 min-w-0 flex-1">
            {/* Unboxed metadata with typographic separators */}
            <div className="flex items-center gap-2 text-xs text-stone-500 flex-wrap">
              {formattedIndex && (
                <>
                  <span className="font-mono font-bold text-[#9A3412] tabular-nums">
                    NO.{formattedIndex}
                  </span>
                  <span aria-hidden="true">·</span>
                </>
              )}
              <span className="font-mono font-semibold text-[#78350F] uppercase tracking-wider">
                {topic.sectorId}
              </span>
              <span aria-hidden="true">·</span>
              <span className="text-stone-600">{topic.theory.modelName}</span>
              <span aria-hidden="true">·</span>
              <span className="text-[#9A3412] font-medium">{topic.reality.slangTerm}</span>
            </div>

            <h3 className="font-serif-sc text-lg sm:text-xl font-bold text-stone-900 tracking-tight leading-snug">
              {topic.title}
            </h3>

            <p className="text-xs sm:text-sm text-stone-600 leading-relaxed max-w-3xl">
              {topic.shortSummary}
            </p>
          </div>

          {/* Per-card perspective toggle + Bookmark + Collapse */}
          <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0">
            {/* Segmented perspective switcher */}
            <div
              role="group"
              aria-label="单卡视角切换"
              className="flex items-center gap-0.5 p-1 bg-[#F3EFE6] border border-stone-200/90 rounded-lg"
            >
              {(
                [
                  { id: 'dual', label: '双轨对照' },
                  { id: 'theory', label: '仅看理论' },
                  { id: 'reality', label: '仅看实相' },
                ] as const
              ).map((mode) => (
                <button
                  key={mode.id}
                  onClick={() => {
                    setViewMode(mode.id);
                    if (!isExpanded) setIsExpanded(true);
                    hapticSound.playDetentClick('tick');
                  }}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    viewMode === mode.id
                      ? 'bg-white text-stone-900 font-semibold shadow-xs'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  {mode.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={() => {
                  onToggleSave();
                  hapticSound.playDetentClick('tick');
                }}
                title={isSaved ? '取消收藏' : '收藏此主题'}
                className={`w-9 h-9 flex items-center justify-center rounded-lg border transition-colors ${
                  isSaved
                    ? 'text-[#9A3412] bg-amber-50 border-amber-300/80'
                    : 'text-stone-500 border-transparent hover:text-stone-900 hover:bg-stone-100'
                }`}
              >
                <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
              </button>
              <button
                onClick={() => {
                  setIsExpanded(!isExpanded);
                  hapticSound.playDetentClick('tick');
                }}
                title={isExpanded ? '收起详情' : '展开详情'}
                className="w-9 h-9 flex items-center justify-center text-stone-500 hover:text-stone-900 hover:bg-stone-100 rounded-lg transition-colors"
              >
                {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>

        {/* Core Contradiction Callout */}
        <div className="mt-4 py-2.5 px-3.5 rounded-lg bg-[#F3EFE6] border border-stone-200/90 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
          <div className="text-stone-800 leading-relaxed">
            <span className="font-semibold text-stone-900">制度温差核心：</span>
            <span>{topic.dissonanceAnalysis.coreContradiction}</span>
          </div>
          <div className="font-mono text-[#9A3412] font-semibold whitespace-nowrap shrink-0 tabular-nums">
            扭曲度：{topic.dissonanceAnalysis.distortionFactor}
          </div>
        </div>
      </div>

      {/* Main Dual-Column Body */}
      {isExpanded && (
        <div className="p-5 sm:p-6 space-y-5">
          <div
            className={`grid gap-6 items-stretch ${
              viewMode === 'dual' ? 'grid-cols-1 lg:grid-cols-2' : 'grid-cols-1'
            }`}
          >
            {/* Column 1: Theoretical & Regulatory Model */}
            {showTheory && (
              <div className="rounded-lg border border-stone-200 bg-[#FBF9F5]/50 p-5 flex flex-col justify-between space-y-4">
                <div className="space-y-3">
                  <div className="flex items-baseline justify-between gap-2 pb-2.5 border-b border-stone-200">
                    <span className="text-xs font-bold tracking-wider text-[#1E3A8A]">
                      01. 理论合规与官方模型
                    </span>
                    <span className="text-xs text-stone-500">
                      {topic.theory.officialPromise}
                    </span>
                  </div>

                  <h4 className="font-serif-sc text-base font-bold text-stone-900">
                    {topic.theory.title}
                  </h4>

                  <p className={`text-stone-700 leading-relaxed font-serif-sc ${fontSizeClass}`}>
                    {topic.theory.coreMechanism}
                  </p>
                </div>

                <div className="space-y-3 pt-3 border-t border-stone-200/80">
                  <div className="text-xs font-semibold text-stone-600">
                    公开监管与教科书基准指标
                  </div>
                  <dl className="divide-y divide-stone-200/70 border-y border-stone-200/70">
                    {topic.theory.standardMetrics.map((m, i) => (
                      <div key={i} className="py-2 flex items-baseline justify-between gap-4 text-xs">
                        <dt className="text-stone-600">{m.label}</dt>
                        <dd className="font-mono font-semibold text-[#1E3A8A] tabular-nums text-right">
                          {m.value}
                        </dd>
                      </div>
                    ))}
                  </dl>

                  <div className="text-xs text-stone-500 pt-1">
                    制度依据：{topic.theory.regulatoryFramework}
                  </div>
                </div>
              </div>
            )}

            {/* Column 2: Underground Reality & Unspoken Mechanics */}
            {showReality && (
              <div className="rounded-lg border border-[#E6DCD2] bg-[#FAF6F0] p-5 flex flex-col justify-between space-y-4">
                <div className="space-y-3">
                  <div className="flex items-baseline justify-between gap-2 pb-2.5 border-b border-[#E6DCD2]">
                    <span className="text-xs font-bold tracking-wider text-[#9A3412]">
                      02. 实相博弈与潜规则底牌
                    </span>
                    <span className="text-xs font-mono text-[#78350F]">
                      {topic.reality.slangTerm}
                    </span>
                  </div>

                  <h4 className="font-serif-sc text-base font-bold text-stone-900">
                    {topic.reality.title}
                  </h4>

                  <p className={`text-stone-800 leading-relaxed font-serif-sc ${fontSizeClass}`}>
                    {topic.reality.actualMechanism}
                  </p>

                  {/* Dark Patterns */}
                  <div className="pt-2 space-y-2">
                    <div className="text-xs font-semibold text-[#78350F]">
                      实操暗流与规避手法
                    </div>
                    <ul className="space-y-1.5">
                      {topic.reality.darkPatterns.map((dp, i) => (
                        <li
                          key={i}
                          className="text-xs text-stone-800 leading-relaxed flex items-start gap-2"
                        >
                          <span className="font-mono text-[#9A3412] font-bold shrink-0 tabular-nums">
                            0{i + 1}.
                          </span>
                          <span>{dp}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="space-y-3 pt-3 border-t border-[#E6DCD2]">
                  <dl className="divide-y divide-[#E6DCD2] border-y border-[#E6DCD2]">
                    {topic.reality.hiddenMetrics.map((hm, i) => (
                      <div key={i} className="py-2 flex items-baseline justify-between gap-4 text-xs">
                        <dt className="text-stone-600">{hm.label}</dt>
                        <dd className="font-mono font-semibold text-[#9A3412] tabular-nums text-right">
                          {hm.value}
                        </dd>
                      </div>
                    ))}
                  </dl>

                  {/* Editorial Pull Quote for Survival Law */}
                  <blockquote className="py-2.5 px-3 bg-[#F3ECE1] rounded text-xs font-serif-sc italic text-stone-800 leading-relaxed">
                    {topic.reality.survivalLaw}
                  </blockquote>
                </div>
              </div>
            )}
          </div>

          {/* Bottom Rent-Seeker vs Victim Summary & Dossier Link */}
          <div className="pt-4 border-t border-stone-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-6 text-stone-600">
              <div>
                <span className="text-stone-500">利益寻租方：</span>
                <span className="text-stone-900 font-semibold">
                  {topic.dissonanceAnalysis.rentSeekerGroup}
                </span>
              </div>
              <span className="hidden sm:inline text-stone-300" aria-hidden="true">|</span>
              <div>
                <span className="text-stone-500">风险买单方：</span>
                <span className="text-[#9A3412] font-semibold">
                  {topic.dissonanceAnalysis.victimGroup}
                </span>
              </div>
            </div>

            {onNavigateToCase && (
              <button
                onClick={() => {
                  onNavigateToCase();
                  hapticSound.playPageTurn();
                }}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#78350F] hover:text-stone-900 transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
              >
                <span>查阅本板块 15 篇实相案卷</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      )}
    </article>
  );
};
