import React from 'react';
import { X, Bookmark, Trash2 } from 'lucide-react';
import { DualMatrixTopic, DeepCaseDossier } from '../types/finance';
import { hapticSound } from '../utils/audio';

interface BookmarksDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  savedTopicIds: string[];
  savedDossierIds: string[];
  allTopics: DualMatrixTopic[];
  allDossiers: DeepCaseDossier[];
  onRemoveTopic: (id: string) => void;
  onRemoveDossier: (id: string) => void;
  onSelectTopic: (topic: DualMatrixTopic) => void;
  onSelectDossier: (dossier: DeepCaseDossier) => void;
}

export const BookmarksDrawer: React.FC<BookmarksDrawerProps> = ({
  isOpen,
  onClose,
  savedTopicIds,
  savedDossierIds,
  allTopics,
  allDossiers,
  onRemoveTopic,
  onRemoveDossier,
  onSelectTopic,
  onSelectDossier,
}) => {
  if (!isOpen) return null;

  const savedTopics = allTopics.filter((t) => savedTopicIds.includes(t.id));
  const savedDossiers = allDossiers.filter((d) => savedDossierIds.includes(d.id));
  const totalCount = savedTopics.length + savedDossiers.length;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-stone-900/50 backdrop-blur-xs">
      <div className="w-full sm:max-w-lg bg-[#FBF9F5] border border-stone-300 rounded-t-2xl sm:rounded-xl p-5 shadow-xl space-y-4 max-h-[85vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-stone-200">
          <div className="flex items-baseline gap-2">
            <h2 className="font-serif-sc text-lg font-bold text-stone-900">
              我的案卷典藏库
            </h2>
            <span className="text-xs font-mono text-stone-500 tabular-nums">
              · 共 {totalCount} 篇
            </span>
          </div>
          <button
            onClick={() => {
              onClose();
              hapticSound.playDetentClick('tick');
            }}
            className="w-9 h-9 rounded-lg flex items-center justify-center text-stone-500 hover:text-stone-900 hover:bg-stone-200/60"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {totalCount === 0 ? (
          <div className="py-12 text-center space-y-2">
            <Bookmark className="w-7 h-7 text-stone-400 mx-auto" />
            <div className="text-sm text-stone-700 font-medium">暂无收藏的案卷或主题</div>
            <p className="text-xs text-stone-500 max-w-xs mx-auto">
              在阅读双轨矩阵或深度案卷时，点击右上角的书签图标即可收录于此，随时研读。
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {/* Saved Deep Dossiers */}
            {savedDossiers.length > 0 && (
              <div className="space-y-2">
                <div className="text-xs font-bold text-[#9A3412] tracking-wider">
                  深度穿透案卷 ({savedDossiers.length})
                </div>
                <div className="space-y-2">
                  {savedDossiers.map((d) => (
                    <div
                      key={d.id}
                      className="p-3.5 rounded-lg bg-white border border-stone-200 flex items-center justify-between gap-3 hover:border-stone-400 transition-colors"
                    >
                      <div
                        onClick={() => {
                          onSelectDossier(d);
                          onClose();
                          hapticSound.playPageTurn();
                        }}
                        className="cursor-pointer space-y-1 flex-1 min-w-0"
                      >
                        <div className="flex items-center gap-2 text-xs text-stone-500">
                          <span className="font-mono font-bold text-[#9A3412] tabular-nums">
                            {d.code}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="truncate">{d.involvedScale.split('/')[0]}</span>
                        </div>
                        <h4 className="font-serif-sc text-sm font-bold text-stone-900 truncate hover:text-[#9A3412]">
                          {d.title}
                        </h4>
                      </div>

                      <button
                        onClick={() => {
                          onRemoveDossier(d.id);
                          hapticSound.playDetentClick('tick');
                        }}
                        className="w-9 h-9 flex items-center justify-center text-stone-400 hover:text-[#9A3412] shrink-0"
                        title="移除收藏"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Saved Matrix Topics */}
            {savedTopics.length > 0 && (
              <div className="space-y-2">
                <div className="text-xs font-bold text-[#1E3A8A] tracking-wider">
                  双轨对比主题 ({savedTopics.length})
                </div>
                <div className="space-y-2">
                  {savedTopics.map((t) => (
                    <div
                      key={t.id}
                      className="p-3.5 rounded-lg bg-white border border-stone-200 flex items-center justify-between gap-3 hover:border-stone-400 transition-colors"
                    >
                      <div
                        onClick={() => {
                          onSelectTopic(t);
                          onClose();
                          hapticSound.playPageTurn();
                        }}
                        className="cursor-pointer space-y-1 flex-1 min-w-0"
                      >
                        <div className="text-xs font-mono text-[#78350F] uppercase">
                          {t.sectorId}
                        </div>
                        <h4 className="font-serif-sc text-sm font-bold text-stone-900 truncate hover:text-[#1E3A8A]">
                          {t.title}
                        </h4>
                        <p className="text-xs text-stone-500 truncate">
                          {t.dissonanceAnalysis.coreContradiction}
                        </p>
                      </div>

                      <button
                        onClick={() => {
                          onRemoveTopic(t.id);
                          hapticSound.playDetentClick('tick');
                        }}
                        className="w-9 h-9 flex items-center justify-center text-stone-400 hover:text-[#9A3412] shrink-0"
                        title="移除收藏"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
