import React from 'react';
import { Layers, FileSearch, Sparkles, Bookmark } from 'lucide-react';
import { hapticSound } from '../utils/audio';

export type ActiveTab = 'matrix' | 'dossiers' | 'sandbox' | 'bookmarks';

interface BottomTabBarProps {
  activeTab: ActiveTab;
  onChangeTab: (tab: ActiveTab) => void;
  savedCount: number;
}

export const BottomTabBar: React.FC<BottomTabBarProps> = ({
  activeTab,
  onChangeTab,
  savedCount,
}) => {
  const tabs = [
    { id: 'matrix' as const, label: '双轨矩阵', icon: Layers },
    { id: 'dossiers' as const, label: '深度案卷', icon: FileSearch },
    { id: 'sandbox' as const, label: '穿透沙盒', icon: Sparkles },
    { id: 'bookmarks' as const, label: '案卷典藏', icon: Bookmark, badge: savedCount },
  ];

  return (
    <nav className="sm:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#FBF9F5]/95 backdrop-blur-md border-t border-stone-200 pb-[max(env(safe-area-inset-bottom),8px)] pt-1">
      <div className="max-w-md mx-auto grid grid-cols-4 items-center min-h-[52px] px-2">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              onClick={() => {
                onChangeTab(tab.id);
                hapticSound.playDetentClick('tick');
              }}
              className={`relative min-h-[44px] flex flex-col items-center justify-center transition-colors ${
                isActive ? 'text-stone-900 font-bold' : 'text-stone-500 hover:text-stone-800'
              }`}
            >
              <div className="relative">
                <Icon className="w-4 h-4" />
                {tab.badge !== undefined && tab.badge > 0 && (
                  <span className="absolute -top-1.5 -right-3 font-mono text-[10px] font-bold text-[#9A3412] tabular-nums">
                    {tab.badge}
                  </span>
                )}
              </div>
              <span className="text-[11px] tracking-tight mt-0.5 whitespace-nowrap">
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
