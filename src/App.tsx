import React, { useState, useEffect } from 'react';
import { Search, Filter, Layers, ArrowRight, X } from 'lucide-react';
import { SectorId } from './types/finance';
import { SECTORS, DUAL_TOPICS, DEEP_CASES } from './data/financeData';
import { Header } from './components/Header';
import { SectorNav } from './components/SectorNav';
import { DualTopicCard } from './components/DualTopicCard';
import { CaseDossierView } from './components/CaseDossierView';
import { AiAuditSandbox } from './components/AiAuditSandbox';
import { BottomTabBar, ActiveTab } from './components/BottomTabBar';
import { SettingsModal } from './components/SettingsModal';
import { BookmarksDrawer } from './components/BookmarksDrawer';
import { CaseCatalogModal } from './components/CaseCatalogModal';
import { XiaomiApkHubModal } from './components/XiaomiApkHubModal';
import { useAndroidNative } from './hooks/useAndroidNative';
import { hapticSound } from './utils/audio';

export default function App() {
  // Navigation & Sector
  const [selectedSectorId, setSelectedSectorId] = useState<SectorId>('banking');
  const [activeTab, setActiveTab] = useState<ActiveTab>('matrix');

  // Search & Filter
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Reader Settings
  const [fontSize, setFontSize] = useState<'sm' | 'base' | 'lg' | 'xl'>('base');
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [isBookmarksOpen, setIsBookmarksOpen] = useState<boolean>(false);
  const [isCaseCatalogOpen, setIsCaseCatalogOpen] = useState<boolean>(false);
  const [isXiaomiModalOpen, setIsXiaomiModalOpen] = useState<boolean>(false);

  // Bookmarks persistence
  const [savedTopicIds, setSavedTopicIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('dual_lens_saved_topics');
      return saved ? JSON.parse(saved) : ['topic-banking-1', 'topic-equities-1'];
    } catch {
      return ['topic-banking-1', 'topic-equities-1'];
    }
  });

  const [savedDossierIds, setSavedDossierIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('dual_lens_saved_dossiers');
      return saved ? JSON.parse(saved) : ['case-banking-001'];
    } catch {
      return ['case-banking-001'];
    }
  });

  // Selected dossier for deep inspection
  const [activeDossierId, setActiveDossierId] = useState<string>('case-banking-001');

  useEffect(() => {
    try {
      localStorage.setItem('dual_lens_saved_topics', JSON.stringify(savedTopicIds));
    } catch {
      // Ignore
    }
  }, [savedTopicIds]);

  useEffect(() => {
    try {
      localStorage.setItem('dual_lens_saved_dossiers', JSON.stringify(savedDossierIds));
    } catch {
      // Ignore
    }
  }, [savedDossierIds]);

  const toggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    hapticSound.setEnabled(next);
  };

  const toggleSaveTopic = (id: string) => {
    setSavedTopicIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleSaveDossier = (id: string) => {
    setSavedDossierIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSelectSector = (id: SectorId) => {
    setSelectedSectorId(id);
    const caseForSector = DEEP_CASES.find((c) => c.sectorId === id);
    if (caseForSector) setActiveDossierId(caseForSector.id);
  };

  // Font size mapping to CSS class
  const getFontSizeClass = () => {
    switch (fontSize) {
      case 'sm':
        return 'text-xs';
      case 'base':
        return 'text-sm';
      case 'lg':
        return 'text-base';
      case 'xl':
        return 'text-lg';
      default:
        return 'text-sm';
    }
  };

  // Filter topics
  const filteredTopics = DUAL_TOPICS.filter((t) => {
    const matchesSector = t.sectorId === selectedSectorId;
    if (!searchQuery.trim()) return matchesSector;
    const q = searchQuery.toLowerCase();
    const matchesQuery =
      t.title.toLowerCase().includes(q) ||
      t.shortSummary.toLowerCase().includes(q) ||
      t.theory.coreMechanism.toLowerCase().includes(q) ||
      t.reality.actualMechanism.toLowerCase().includes(q) ||
      t.reality.slangTerm.toLowerCase().includes(q);
    return matchesSector && matchesQuery;
  });

  // Filter cases across all 270 cases when searching
  const matchedDossiers = searchQuery.trim()
    ? DEEP_CASES.filter((c) => {
        const q = searchQuery.toLowerCase();
        return (
          c.title.toLowerCase().includes(q) ||
          c.code.toLowerCase().includes(q) ||
          c.riskCategory.toLowerCase().includes(q) ||
          c.involvedScale.toLowerCase().includes(q) ||
          c.subtitle.toLowerCase().includes(q) ||
          c.backgroundBrief.toLowerCase().includes(q) ||
          (c.tags && c.tags.some((tag) => tag.toLowerCase().includes(q)))
        );
      })
    : [];

  // Current dossier for the selected sector or active dossier
  const currentDossier =
    DEEP_CASES.find((d) => d.id === activeDossierId) ||
    DEEP_CASES.find((d) => d.sectorId === selectedSectorId) ||
    DEEP_CASES[0];

  // Quick jump from topic card directly to case dossier
  const handleJumpToCase = (sectorId: SectorId) => {
    const matched = DEEP_CASES.find((d) => d.sectorId === sectorId);
    if (matched) {
      setActiveDossierId(matched.id);
      setActiveTab('dossiers');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Native Android / Xiaomi HyperOS chrome, safe-area & tiered hardware back handler
  const { exitToastVisible } = useAndroidNative({
    hasOpenOverlay:
      isXiaomiModalOpen || isCaseCatalogOpen || isBookmarksOpen || isSettingsOpen,
    closeTopOverlay: () => {
      if (isXiaomiModalOpen) {
        setIsXiaomiModalOpen(false);
      } else if (isCaseCatalogOpen) {
        setIsCaseCatalogOpen(false);
      } else if (isBookmarksOpen) {
        setIsBookmarksOpen(false);
      } else if (isSettingsOpen) {
        setIsSettingsOpen(false);
      }
    },
    hasSearchQuery: searchQuery.trim().length > 0,
    clearSearchQuery: () => setSearchQuery(''),
    isOnPrimaryTab: activeTab === 'matrix',
    returnToPrimaryTab: () => setActiveTab('matrix'),
  });

  return (
    <div
      id="top"
      className="min-h-screen bg-[#FBF9F5] text-stone-900 flex flex-col selection:bg-amber-900/15 selection:text-stone-900"
    >
      {/* Unified Compact Masthead */}
      <Header
        selectedSectorId={selectedSectorId}
        onSelectSector={handleSelectSector}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenBookmarks={() => setIsBookmarksOpen(true)}
        onOpenXiaomiApkHub={() => setIsXiaomiModalOpen(true)}
        savedCount={savedTopicIds.length + savedDossierIds.length}
      />

      {/* Main Editorial Reading Canvas */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 pt-5 pb-[calc(5.5rem+env(safe-area-inset-bottom,0px))] sm:pb-16 space-y-6">
        {/* Compact Workspace Utility Strip: Sector Masthead + Search + Mode Switcher */}
        <section aria-label="板块导语与工作区控制栏" className="space-y-4">
          <SectorNav selectedSectorId={selectedSectorId} />

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            {/* Search Input */}
            <div className="relative flex-1 max-w-xl">
              <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="搜寻金融暗话、抽屉协议、融券代差、案卷编号（如 BK-005）..."
                className="w-full h-10 pl-10 pr-9 rounded-lg bg-white border border-stone-300 text-xs sm:text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:border-stone-900 transition-colors"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  aria-label="清除搜索"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Mode Switcher */}
            <div className="flex items-center gap-1 p-1 bg-[#F3EFE6] rounded-lg border border-stone-200/90 self-start sm:self-auto">
              <button
                onClick={() => {
                  setActiveTab('matrix');
                  hapticSound.playDetentClick('tick');
                }}
                className={`px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  activeTab === 'matrix'
                    ? 'bg-white text-stone-900 font-semibold shadow-xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                双轨对照 ({DUAL_TOPICS.length})
              </button>
              <button
                onClick={() => {
                  setActiveTab('dossiers');
                  hapticSound.playDetentClick('tick');
                }}
                className={`px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  activeTab === 'dossiers'
                    ? 'bg-white text-stone-900 font-semibold shadow-xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                深度案卷 ({DEEP_CASES.length})
              </button>
              <button
                onClick={() => {
                  setActiveTab('sandbox');
                  hapticSound.playDetentClick('tick');
                }}
                className={`px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  activeTab === 'sandbox'
                    ? 'bg-white text-stone-900 font-semibold shadow-xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                穿透审计沙盒
              </button>
            </div>
          </div>
        </section>

        {/* Content View 1: 双轨对比矩阵 (Matrix) */}
        {activeTab === 'matrix' && (
          <section className="space-y-5">
            {/* Quick-jump Index Rail for Current Sector's Dual Topics */}
            {filteredTopics.length > 0 && (
              <div className="space-y-2.5">
                <div className="flex items-baseline justify-between gap-2 flex-wrap text-xs">
                  <div className="flex items-baseline gap-2">
                    <span className="font-serif-sc text-sm font-bold text-stone-900">
                      {SECTORS.find((s) => s.id === selectedSectorId)?.name} · 双轨对照专题
                    </span>
                    <span className="text-stone-400" aria-hidden="true">·</span>
                    <span className="text-stone-500 font-mono tabular-nums">
                      本板块 {filteredTopics.length} 组 / 全库 {DUAL_TOPICS.length} 组对照卡片
                    </span>
                  </div>
                  <span className="text-stone-500">
                    点击卡片编号可快速定位议题，单卡右上角支持独立切换「理论 / 实相」视角
                  </span>
                </div>

                <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
                  {filteredTopics.map((t, idx) => {
                    const formattedNum = String(idx + 1).padStart(2, '0');
                    const shortLabel = t.title.split('：')[0] || t.title;
                    return (
                      <button
                        key={t.id}
                        onClick={() => {
                          const el = document.getElementById(t.id);
                          if (el) {
                            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                          }
                          hapticSound.playDetentClick('tick');
                        }}
                        className="px-3 py-1.5 rounded-lg text-xs text-left whitespace-nowrap shrink-0 transition-colors bg-white text-stone-700 hover:bg-[#F3EFE6] hover:text-stone-900 border border-stone-200 flex items-center gap-2"
                      >
                        <span className="font-mono text-xs font-bold text-[#9A3412] tabular-nums">
                          {formattedNum}.
                        </span>
                        <span className="truncate max-w-[170px] font-medium">
                          {shortLabel}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {filteredTopics.length === 0 ? (
              <div className="p-10 text-center rounded-xl bg-white border border-stone-200 space-y-2">
                <Filter className="w-7 h-7 text-stone-400 mx-auto" />
                <div className="text-sm text-stone-700 font-medium">
                  当前板块未找到匹配的双轨主题
                </div>
                <p className="text-xs text-stone-500">
                  请尝试更换检索关键词，或点击下方检索命中的跨板块深度案卷
                </p>
              </div>
            ) : (
              filteredTopics.map((topic, idx) => (
                <DualTopicCard
                  key={topic.id}
                  topic={topic}
                  index={idx}
                  isSaved={savedTopicIds.includes(topic.id)}
                  onToggleSave={() => toggleSaveTopic(topic.id)}
                  onNavigateToCase={() => handleJumpToCase(topic.sectorId)}
                  fontSizeClass={getFontSizeClass()}
                />
              ))
            )}

            {/* Matched Deep Cases from Global 270-Case Library */}
            {searchQuery.trim() && matchedDossiers.length > 0 && (
              <div className="p-5 rounded-xl bg-white border border-stone-200 space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-stone-200">
                  <div className="flex items-baseline gap-2 text-xs">
                    <span className="font-bold text-[#9A3412]">
                      检索命中的实相案卷
                    </span>
                    <span className="font-mono text-stone-500 tabular-nums">
                      · 共 {matchedDossiers.length} 篇
                    </span>
                  </div>
                  <button
                    onClick={() => {
                      setIsCaseCatalogOpen(true);
                      hapticSound.playDetentClick('tick');
                    }}
                    className="text-xs text-[#78350F] hover:text-stone-900 flex items-center gap-1 font-semibold"
                  >
                    <span>查看全案目录</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="divide-y divide-stone-200">
                  {matchedDossiers.slice(0, 6).map((d) => (
                    <div
                      key={d.id}
                      onClick={() => {
                        setSelectedSectorId(d.sectorId);
                        setActiveDossierId(d.id);
                        setActiveTab('dossiers');
                        hapticSound.playPageTurn();
                      }}
                      className="py-3 first:pt-1 last:pb-1 hover:bg-[#FBF9F5] cursor-pointer flex items-center justify-between gap-3 text-xs transition-colors"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2 text-stone-500 flex-wrap">
                          <span className="font-mono font-bold text-[#9A3412] tabular-nums">
                            {d.code}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>
                            {SECTORS.find((s) => s.id === d.sectorId)?.name}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#78350F] truncate max-w-[200px]">
                            {d.riskCategory}
                          </span>
                        </div>
                        <div className="font-serif-sc text-sm font-bold text-stone-900 truncate">
                          {d.title}
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-stone-400 shrink-0" />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Editorial Footer Banner leading to 270 Deep Dossiers */}
            <div className="p-5 rounded-xl bg-[#F3EFE6] border border-stone-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
              <div className="space-y-1">
                <div className="font-serif-sc text-sm font-bold text-stone-900">
                  深度案卷穿透档案库（全六大板块共收录 {DEEP_CASES.length} 宗典型案卷）
                </div>
                <p className="text-stone-600">
                  完整披露：纸面合规备案流程 · 黑箱抽屉协议复盘 · 监管审计原始铁证 · 多方零和博弈图谱
                </p>
              </div>
              <button
                onClick={() => {
                  setActiveTab('dossiers');
                  hapticSound.playPageTurn();
                }}
                className="min-h-[40px] px-4 py-2 rounded-lg bg-stone-900 hover:bg-stone-800 text-[#FBF9F5] font-medium text-xs flex items-center gap-1.5 shrink-0 transition-colors self-start sm:self-auto"
              >
                <span>进入深度案卷库</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </section>
        )}

        {/* Content View 2: 深度案卷穿透 (Dossiers) */}
        {activeTab === 'dossiers' && (
          <section className="space-y-4">
            {/* Dossier Navigation Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-stone-200">
              <div className="flex items-baseline gap-2 flex-wrap text-xs">
                <span className="font-serif-sc text-sm font-bold text-stone-900">
                  {SECTORS.find((s) => s.id === selectedSectorId)?.name} · 案卷卷宗
                </span>
                <span className="text-stone-400" aria-hidden="true">·</span>
                <span className="text-stone-500 font-mono tabular-nums">
                  本板块 {DEEP_CASES.filter((c) => c.sectorId === selectedSectorId).length} 卷 / 全库 {DEEP_CASES.length} 卷
                </span>
              </div>

              {(() => {
                const sectorCases = DEEP_CASES.filter(
                  (c) => c.sectorId === selectedSectorId
                );
                const currentIndex = sectorCases.findIndex(
                  (c) => c.id === currentDossier.id
                );

                return (
                  <div className="flex items-center gap-2 self-end sm:self-auto flex-wrap">
                    <button
                      onClick={() => {
                        setIsCaseCatalogOpen(true);
                        hapticSound.playDetentClick('tick');
                      }}
                      className="min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold bg-stone-900 hover:bg-stone-800 text-[#FBF9F5] flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                    >
                      <Layers className="w-3.5 h-3.5" />
                      <span>案卷全景目录 ({sectorCases.length})</span>
                    </button>

                    <div className="h-4 w-px bg-stone-300 mx-0.5" />

                    <button
                      disabled={currentIndex <= 0}
                      onClick={() => {
                        if (currentIndex > 0) {
                          setActiveDossierId(sectorCases[currentIndex - 1].id);
                          hapticSound.playDetentClick('tick');
                        }
                      }}
                      className="min-h-[36px] px-2.5 py-1 rounded-lg text-xs font-medium bg-white border border-stone-300 text-stone-700 hover:text-stone-900 disabled:opacity-40 transition-colors"
                    >
                      上一卷
                    </button>
                    <span className="text-xs font-mono text-stone-600 px-1 tabular-nums">
                      {currentIndex >= 0
                        ? `${currentIndex + 1} / ${sectorCases.length}`
                        : '-'}
                    </span>
                    <button
                      disabled={
                        currentIndex < 0 || currentIndex >= sectorCases.length - 1
                      }
                      onClick={() => {
                        if (currentIndex < sectorCases.length - 1) {
                          setActiveDossierId(sectorCases[currentIndex + 1].id);
                          hapticSound.playDetentClick('tick');
                        }
                      }}
                      className="min-h-[36px] px-2.5 py-1 rounded-lg text-xs font-medium bg-white border border-stone-300 text-stone-700 hover:text-stone-900 disabled:opacity-40 transition-colors"
                    >
                      下一卷
                    </button>
                  </div>
                );
              })()}
            </div>

            {/* Horizontal Index Rail for Current Sector's 15 Cases */}
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
              {DEEP_CASES.filter((c) => c.sectorId === selectedSectorId).map(
                (d, index) => {
                  const isCurrent = currentDossier.id === d.id;
                  const formattedNum = String(index + 1).padStart(2, '0');
                  return (
                    <button
                      key={d.id}
                      onClick={() => {
                        setActiveDossierId(d.id);
                        hapticSound.playDetentClick('tick');
                      }}
                      className={`px-3.5 py-2 rounded-lg text-xs text-left whitespace-nowrap shrink-0 transition-colors border flex items-center gap-2.5 ${
                        isCurrent
                          ? 'bg-stone-900 text-[#FBF9F5] border-stone-900 font-semibold'
                          : 'bg-white text-stone-700 hover:bg-[#F3EFE6] border-stone-200'
                      }`}
                    >
                      <span
                        className={`font-mono text-xs font-bold tabular-nums ${
                          isCurrent ? 'text-amber-300' : 'text-[#9A3412]'
                        }`}
                      >
                        {formattedNum}.
                      </span>
                      <span className="truncate max-w-[190px]">{d.title}</span>
                    </button>
                  );
                }
              )}
            </div>

            {/* Current Dossier View */}
            <CaseDossierView
              dossier={currentDossier}
              isSaved={savedDossierIds.includes(currentDossier.id)}
              onToggleSave={() => toggleSaveDossier(currentDossier.id)}
              fontSizeClass={getFontSizeClass()}
              onTagClick={(tag) => setSearchQuery(tag)}
            />
          </section>
        )}

        {/* Content View 3: AI 穿透式审计沙盒 (Sandbox) */}
        {activeTab === 'sandbox' && (
          <section>
            <AiAuditSandbox currentSectorId={selectedSectorId} />
          </section>
        )}

        {/* Content View 4: 案卷典藏库 (Bookmarks View when tapped from mobile bottom bar) */}
        {activeTab === 'bookmarks' && (
          <section className="space-y-4">
            <div className="p-5 rounded-xl bg-white border border-stone-200">
              <div className="flex items-baseline justify-between pb-3 border-b border-stone-200">
                <h2 className="font-serif-sc text-lg font-bold text-stone-900">
                  我的案卷典藏与研读记录
                </h2>
                <span className="text-xs font-mono text-stone-500 tabular-nums">
                  共 {savedTopicIds.length + savedDossierIds.length} 篇
                </span>
              </div>

              {savedTopicIds.length === 0 && savedDossierIds.length === 0 ? (
                <div className="py-12 text-center space-y-2">
                  <div className="text-sm text-stone-600">典藏库尚无收录内容</div>
                  <p className="text-xs text-stone-400">
                    在阅读双轨矩阵或深度案卷时，点击书签图标即可收藏。
                  </p>
                </div>
              ) : (
                <div className="mt-4 space-y-5">
                  {savedDossierIds.length > 0 && (
                    <div className="space-y-2">
                      <div className="text-xs font-bold text-[#9A3412] tracking-wider">
                        收藏的深度案卷
                      </div>
                      <div className="divide-y divide-stone-200 border-y border-stone-200">
                        {DEEP_CASES.filter((d) =>
                          savedDossierIds.includes(d.id)
                        ).map((d) => (
                          <div
                            key={d.id}
                            className="py-3 flex items-center justify-between gap-3"
                          >
                            <div
                              onClick={() => {
                                setActiveDossierId(d.id);
                                setActiveTab('dossiers');
                                hapticSound.playPageTurn();
                              }}
                              className="cursor-pointer space-y-0.5 flex-1 min-w-0"
                            >
                              <div className="flex items-center gap-2 text-xs text-stone-500">
                                <span className="font-mono font-bold text-[#9A3412] tabular-nums">
                                  {d.code}
                                </span>
                                <span aria-hidden="true">·</span>
                                <span>{d.involvedScale.split('/')[0]}</span>
                              </div>
                              <h4 className="font-serif-sc text-sm font-bold text-stone-900 truncate hover:text-[#9A3412]">
                                {d.title}
                              </h4>
                            </div>
                            <button
                              onClick={() => toggleSaveDossier(d.id)}
                              className="w-9 h-9 flex items-center justify-center text-stone-400 hover:text-[#9A3412]"
                              title="移除"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {savedTopicIds.length > 0 && (
                    <div className="space-y-2">
                      <div className="text-xs font-bold text-[#1E3A8A] tracking-wider">
                        收藏的双轨主题
                      </div>
                      <div className="divide-y divide-stone-200 border-y border-stone-200">
                        {DUAL_TOPICS.filter((t) =>
                          savedTopicIds.includes(t.id)
                        ).map((t) => (
                          <div
                            key={t.id}
                            className="py-3 flex items-center justify-between gap-3"
                          >
                            <div
                              onClick={() => {
                                setSelectedSectorId(t.sectorId);
                                setActiveTab('matrix');
                                hapticSound.playPageTurn();
                              }}
                              className="cursor-pointer space-y-0.5 flex-1 min-w-0"
                            >
                              <span className="font-mono text-xs text-[#78350F] uppercase">
                                {t.sectorId}
                              </span>
                              <h4 className="font-serif-sc text-sm font-bold text-stone-900 truncate hover:text-[#1E3A8A]">
                                {t.title}
                              </h4>
                            </div>
                            <button
                              onClick={() => toggleSaveTopic(t.id)}
                              className="w-9 h-9 flex items-center justify-center text-stone-400 hover:text-[#9A3412]"
                              title="移除"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </section>
        )}
      </main>

      {/* Mobile Fixed Bottom Navigation Bar */}
      <BottomTabBar
        activeTab={activeTab}
        onChangeTab={(tab) => setActiveTab(tab)}
        savedCount={savedTopicIds.length + savedDossierIds.length}
      />

      {/* Modals & Drawers */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        fontSize={fontSize}
        onChangeFontSize={(s) => setFontSize(s)}
        soundEnabled={soundEnabled}
        onToggleSound={toggleSound}
        onOpenXiaomiApkHub={() => setIsXiaomiModalOpen(true)}
      />

      <BookmarksDrawer
        isOpen={isBookmarksOpen}
        onClose={() => setIsBookmarksOpen(false)}
        savedTopicIds={savedTopicIds}
        savedDossierIds={savedDossierIds}
        allTopics={DUAL_TOPICS}
        allDossiers={DEEP_CASES}
        onRemoveTopic={(id) => toggleSaveTopic(id)}
        onRemoveDossier={(id) => toggleSaveDossier(id)}
        onSelectTopic={(t) => {
          setSelectedSectorId(t.sectorId);
          setActiveTab('matrix');
        }}
        onSelectDossier={(d) => {
          setSelectedSectorId(d.sectorId);
          setActiveDossierId(d.id);
          setActiveTab('dossiers');
        }}
      />

      <CaseCatalogModal
        isOpen={isCaseCatalogOpen}
        onClose={() => setIsCaseCatalogOpen(false)}
        sectorId={selectedSectorId}
        allDossiers={DEEP_CASES}
        currentDossierId={currentDossier.id}
        onSelectDossier={(dossier) => {
          setSelectedSectorId(dossier.sectorId);
          setActiveDossierId(dossier.id);
        }}
        savedDossierIds={savedDossierIds}
      />

      <XiaomiApkHubModal
        isOpen={isXiaomiModalOpen}
        onClose={() => setIsXiaomiModalOpen(false)}
      />

      {/* Android Hardware / HyperOS Back Double-Press Exit Toast */}
      {exitToastVisible && (
        <div
          role="status"
          aria-live="polite"
          className="fixed left-1/2 -translate-x-1/2 bottom-[calc(4.75rem+env(safe-area-inset-bottom,0px))] sm:bottom-8 z-50 px-4 py-2.5 rounded-xl bg-stone-900/95 text-[#FBF9F5] border border-stone-700/80 shadow-lg text-xs font-medium tracking-wide whitespace-nowrap pointer-events-none"
        >
          再按一次返回键退出「市场双棱镜」
        </div>
      )}
    </div>
  );
}
