import React from 'react';
import { SectorId } from '../types/finance';
import { SECTORS } from '../data/financeData';

interface SectorNavProps {
  selectedSectorId: SectorId;
  onSelectSector?: (id: SectorId) => void;
}

export const SectorNav: React.FC<SectorNavProps> = ({
  selectedSectorId,
}) => {
  const current = SECTORS.find((s) => s.id === selectedSectorId);
  if (!current) return null;

  return (
    <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 pb-3 border-b border-stone-200">
      <div className="flex items-baseline gap-2.5 flex-wrap">
        <h2 className="font-serif-sc text-xl sm:text-2xl font-bold text-stone-900 tracking-tight">
          {current.name}
        </h2>
        <span className="text-xs text-stone-400" aria-hidden="true">·</span>
        <span className="text-xs font-mono uppercase tracking-wider text-stone-500">
          {current.enName}
        </span>
      </div>
      <p className="text-xs sm:text-sm text-stone-600 font-serif-sc">
        {current.macroTheme}
      </p>
    </div>
  );
};
