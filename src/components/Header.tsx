import React from 'react';
import { Bookmark, Sliders, Smartphone } from 'lucide-react';
import { SectorId } from '../types/finance';
import { SECTORS } from '../data/financeData';
import { hapticSound } from '../utils/audio';

interface HeaderProps {
  selectedSectorId: SectorId;
  onSelectSector: (id: SectorId) => void;
  onOpenSettings: () => void;
  onOpenBookmarks: () => void;
  onOpenXiaomiApkHub: () => void;
  savedCount: number;
}

const SHORT_SECTOR_LABELS: Record<SectorId, string> = {
  banking: '银行信贷',
  equities: '权益股票',
  bonds: '债券固收',
  derivatives: '衍生对冲',
  wealth: '财富资管',
  forex: '外汇跨境',
};

export const Header: React.FC<HeaderProps> = ({
  selectedSectorId,
  onSelectSector,
  onOpenSettings,
  onOpenBookmarks,
  onOpenXiaomiApkHub,
  savedCount,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-[#FBF9F5]/95 backdrop-blur-md border-b border-stone-200 pt-[env(safe-area-inset-top)]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="font-serif-sc text-lg sm:text-xl font-bold tracking-tight text-stone-900 whitespace-nowrap shrink-0"
        >
          市场双棱镜
        </a>

        {/* Zone 2: Clean single-line text navigation links for 6 sectors */}
        <nav aria-label="金融板块导航" className="hidden md:flex items-center gap-6 text-sm">
          {SECTORS.map((sector) => {
            const isSelected = selectedSectorId === sector.id;
            return (
              <button
                key={sector.id}
                onClick={() => {
                  onSelectSector(sector.id);
                  hapticSound.playDetentClick('tick');
                }}
                className={`py-4 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                  isSelected
                    ? 'border-stone-900 text-stone-900 font-semibold'
                    : 'border-transparent text-stone-500 hover:text-stone-900 font-medium'
                }`}
              >
                {SHORT_SECTOR_LABELS[sector.id] || sector.name}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Concise utility actions */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => {
              onOpenBookmarks();
              hapticSound.playDetentClick('tick');
            }}
            title="查看收藏案卷与主题"
            className="min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-medium text-stone-700 hover:text-stone-900 hover:bg-stone-200/60 transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <Bookmark className="w-3.5 h-3.5 text-[#78350F]" />
            <span>典藏</span>
            {savedCount > 0 && (
              <span className="font-mono font-semibold text-[#9A3412] tabular-nums">
                ({savedCount})
              </span>
            )}
          </button>

          <button
            onClick={() => {
              onOpenSettings();
              hapticSound.playDetentClick('tick');
            }}
            title="版式与阅读设置"
            aria-label="版式与阅读设置"
            className="w-9 h-9 rounded-lg flex items-center justify-center text-stone-600 hover:text-stone-900 hover:bg-stone-200/60 transition-colors shrink-0"
          >
            <Sliders className="w-4 h-4" />
          </button>

          <button
            onClick={() => {
              onOpenXiaomiApkHub();
              hapticSound.playDetentClick('tick');
            }}
            title="小米17 专属 APK 与 SDK 适配中心"
            className="min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-medium bg-stone-900 text-[#FBF9F5] hover:bg-stone-800 transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">小米17 APK</span>
            <span className="sm:hidden">APK</span>
          </button>
        </div>
      </div>

      {/* Mobile Sector Strip (visible only below md) */}
      <div className="md:hidden border-t border-stone-200/80 bg-[#F7F4EE] px-4">
        <div className="flex items-center gap-5 overflow-x-auto no-scrollbar">
          {SECTORS.map((sector) => {
            const isSelected = selectedSectorId === sector.id;
            return (
              <button
                key={sector.id}
                onClick={() => {
                  onSelectSector(sector.id);
                  hapticSound.playDetentClick('tick');
                }}
                className={`py-2.5 text-xs border-b-2 whitespace-nowrap shrink-0 transition-colors ${
                  isSelected
                    ? 'border-stone-900 text-stone-900 font-bold'
                    : 'border-transparent text-stone-500 hover:text-stone-800 font-medium'
                }`}
              >
                {SHORT_SECTOR_LABELS[sector.id] || sector.name}
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
};
