import React, { useState, useMemo } from 'react';
import { X, Search, Bookmark, ArrowRight, Filter } from 'lucide-react';
import { DeepCaseDossier, SectorId } from '../types/finance';
import { SECTORS } from '../data/financeData';
import { hapticSound } from '../utils/audio';

interface CaseCatalogModalProps {
  isOpen: boolean;
  onClose: () => void;
  sectorId: SectorId;
  allDossiers: DeepCaseDossier[];
  currentDossierId: string;
  onSelectDossier: (dossier: DeepCaseDossier) => void;
  savedDossierIds: string[];
}

export const CaseCatalogModal: React.FC<CaseCatalogModalProps> = ({
  isOpen,
  onClose,
  sectorId,
  allDossiers,
  currentDossierId,
  onSelectDossier,
  savedDossierIds,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('全部');

  const currentSector = SECTORS.find((s) => s.id === sectorId);
  const sectorCases = useMemo(
    () => allDossiers.filter((c) => c.sectorId === sectorId),
    [allDossiers, sectorId]
  );

  const categories = useMemo(() => {
    const set = new Set<string>();
    sectorCases.forEach((c) => {
      const parts = c.riskCategory.split('/').map((s) => s.trim());
      parts.forEach((p) => {
        if (p.length > 0 && p.length <= 10) set.add(p);
      });
    });
    return ['全部', ...Array.from(set).slice(0, 8)];
  }, [sectorCases]);

  const filteredCases = useMemo(() => {
    return sectorCases.filter((c) => {
      const matchesCategory =
        selectedCategory === '全部' || c.riskCategory.includes(selectedCategory);

      if (!matchesCategory) return false;
      if (!searchQuery.trim()) return true;

      const q = searchQuery.toLowerCase();
      return (
        c.title.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q) ||
        c.riskCategory.toLowerCase().includes(q) ||
        c.involvedScale.toLowerCase().includes(q) ||
        c.subtitle.toLowerCase().includes(q)
      );
    });
  }, [sectorCases, selectedCategory, searchQuery]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-stone-900/50 backdrop-blur-xs">
      <div className="w-full sm:max-w-2xl bg-[#FBF9F5] border border-stone-300 rounded-t-2xl sm:rounded-xl shadow-xl flex flex-col max-h-[88vh] overflow-hidden">
        {/* Modal Header */}
        <div className="p-4 sm:p-5 bg-white border-b border-stone-200 shrink-0 space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs text-stone-500">
                <span className="font-mono font-semibold text-[#9A3412]">
                  {currentSector?.name} · 案卷目录
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  共收录 {sectorCases.length} 案
                </span>
              </div>
              <h2 className="font-serif-sc text-lg sm:text-xl font-bold text-stone-900 tracking-tight">
                实相穿透案卷库全景索引
              </h2>
            </div>

            <button
              onClick={() => {
                onClose();
                hapticSound.playDetentClick('tick');
              }}
              className="w-9 h-9 flex items-center justify-center rounded-lg text-stone-500 hover:text-stone-900 hover:bg-stone-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Search Bar */}
          <div className="relative">
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="搜寻违规手法、涉案规模、案卷代号（如 BK-005, 融券, 抽屉, 转口）..."
              className="w-full h-10 pl-10 pr-9 rounded-lg bg-[#FBF9F5] border border-stone-300 text-xs text-stone-900 placeholder:text-stone-400 focus:outline-none focus:border-stone-900"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Interactive Category Filter Buttons */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-0.5">
            {categories.map((cat) => {
              const isActive = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  onClick={() => {
                    setSelectedCategory(cat);
                    hapticSound.playDetentClick('tick');
                  }}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium whitespace-nowrap transition-colors shrink-0 ${
                    isActive
                      ? 'bg-stone-900 text-[#FBF9F5] font-semibold'
                      : 'bg-[#F3EFE6] text-stone-600 hover:text-stone-900'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Case List */}
        <div className="p-4 overflow-y-auto space-y-2.5 flex-1">
          {filteredCases.length === 0 ? (
            <div className="p-10 text-center text-stone-500 space-y-2">
              <Filter className="w-7 h-7 mx-auto text-stone-400" />
              <div className="text-xs font-medium text-stone-600">未检索到符合条件的案卷</div>
              <p className="text-xs text-stone-400">请尝试清除检索词或切换至“全部”分类</p>
            </div>
          ) : (
            filteredCases.map((dossier) => {
              const isCurrent = currentDossierId === dossier.id;
              const isSaved = savedDossierIds.includes(dossier.id);

              return (
                <div
                  key={dossier.id}
                  onClick={() => {
                    onSelectDossier(dossier);
                    hapticSound.playPageTurn();
                    onClose();
                  }}
                  className={`p-4 rounded-lg border transition-colors cursor-pointer flex items-start justify-between gap-3 ${
                    isCurrent
                      ? 'bg-[#FAF6F0] border-stone-900'
                      : 'bg-white hover:bg-[#F3EFE6]/60 border-stone-200'
                  }`}
                >
                  <div className="space-y-1 flex-1 min-w-0">
                    <div className="flex items-center gap-2 text-xs text-stone-500 flex-wrap">
                      <span className="font-mono font-bold text-[#9A3412] tabular-nums">
                        {dossier.code}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#78350F] font-medium truncate max-w-[220px]">
                        {dossier.riskCategory}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono text-stone-500 tabular-nums">
                        {dossier.timeframe}
                      </span>
                      {isSaved && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#9A3412] inline-flex items-center gap-0.5 font-medium">
                            <Bookmark className="w-3 h-3 fill-current" />
                            <span>已典藏</span>
                          </span>
                        </>
                      )}
                    </div>

                    <h3 className="font-serif-sc text-sm sm:text-base font-bold text-stone-900 leading-snug">
                      {dossier.title}
                    </h3>

                    <div className="text-xs text-stone-600 font-mono tabular-nums pt-0.5">
                      涉案规模：{dossier.involvedScale.split('/')[0]}
                    </div>
                  </div>

                  <div className="shrink-0 pt-2 text-stone-400">
                    <ArrowRight className="w-4 h-4" />
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="p-3.5 bg-white border-t border-stone-200 flex items-center justify-between text-xs text-stone-600 shrink-0">
          <div className="font-mono tabular-nums">
            当前显示 <strong className="text-stone-900">{filteredCases.length}</strong> / {sectorCases.length} 案
          </div>
          <button
            onClick={() => {
              onClose();
              hapticSound.playDetentClick('tick');
            }}
            className="px-3.5 py-1.5 rounded-lg bg-stone-900 hover:bg-stone-800 text-[#FBF9F5] font-medium text-xs"
          >
            返回阅读
          </button>
        </div>
      </div>
    </div>
  );
};
