import React from 'react';
import { X, Volume2 } from 'lucide-react';
import { hapticSound } from '../utils/audio';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  fontSize: 'sm' | 'base' | 'lg' | 'xl';
  onChangeFontSize: (size: 'sm' | 'base' | 'lg' | 'xl') => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onOpenXiaomiApkHub?: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  fontSize,
  onChangeFontSize,
  soundEnabled,
  onToggleSound,
  onOpenXiaomiApkHub,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-stone-900/50 backdrop-blur-xs">
      <div className="w-full sm:max-w-lg bg-[#FBF9F5] border border-stone-300 rounded-t-2xl sm:rounded-xl p-5 shadow-xl space-y-5 max-h-[85vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-stone-200">
          <h2 className="font-serif-sc text-lg font-bold text-stone-900">
            版式与阅读偏好设置
          </h2>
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

        {/* Font Size Selector */}
        <div className="space-y-2">
          <label className="text-xs font-semibold text-stone-700 block">
            正文字号比例
          </label>
          <div className="grid grid-cols-4 gap-2">
            {[
              { id: 'sm', label: '紧凑 (13px)' },
              { id: 'base', label: '标准 (15px)' },
              { id: 'lg', label: '舒适 (17px)' },
              { id: 'xl', label: '大字 (19px)' },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  onChangeFontSize(item.id as 'sm' | 'base' | 'lg' | 'xl');
                  hapticSound.playDetentClick('tick');
                }}
                className={`min-h-[40px] py-2 px-2 rounded-lg text-xs font-medium transition-colors border ${
                  fontSize === item.id
                    ? 'bg-stone-900 text-[#FBF9F5] border-stone-900 font-semibold'
                    : 'bg-white text-stone-700 border-stone-200 hover:bg-stone-100'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Sound Toggle */}
        <div className="flex items-center justify-between p-4 rounded-lg bg-white border border-stone-200">
          <div className="flex items-center gap-3">
            <Volume2 className="w-4 h-4 text-[#78350F]" />
            <div>
              <div className="text-xs font-bold text-stone-900">翻页与切换微音效</div>
              <div className="text-xs text-stone-500">切换板块与翻阅案卷时提供轻柔纸张触感反馈</div>
            </div>
          </div>
          <button
            onClick={() => {
              onToggleSound();
              hapticSound.playDetentClick('tick');
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold border transition-colors ${
              soundEnabled
                ? 'bg-stone-900 text-[#FBF9F5] border-stone-900'
                : 'bg-[#F3EFE6] text-stone-600 border-stone-300'
            }`}
          >
            {soundEnabled ? '已开启' : '已静音'}
          </button>
        </div>

        {/* Xiaomi 17 APK & SDK Entry */}
        {onOpenXiaomiApkHub && (
          <div
            onClick={() => {
              onClose();
              onOpenXiaomiApkHub();
              hapticSound.playPageTurn();
            }}
            className="p-4 rounded-lg bg-white border border-stone-200 hover:border-stone-900 cursor-pointer flex items-center justify-between gap-3 text-xs transition-colors"
          >
            <div className="space-y-1">
              <div className="font-bold text-stone-900">
                小米17 专属 APK 与 SDK 适配中心（Target SDK 35）
              </div>
              <p className="text-stone-500">
                支持一键安装原生桌面 WebAPK、120Hz LTPO 高刷适配与 Android 源码构建配置
              </p>
            </div>
            <span className="font-mono text-[#9A3412] font-bold shrink-0">查看 &rarr;</span>
          </div>
        )}

        {/* Editorial Methodology Note */}
        <div className="p-4 rounded-lg bg-[#F3EFE6] border border-stone-200/90 space-y-2 text-xs">
          <div className="font-bold text-stone-900">
            关于《市场双棱镜》双栏对照方法论
          </div>
          <p className="text-stone-700 leading-relaxed font-serif-sc">
            现代金融由两套平行的叙事构成：左侧是写在公开教材与募集说明书里的“理论合规模型”，右侧则是运行在抽屉兜底、通道代持与监管套利里的“实相博弈底牌”。通过双栏全景并排与 90 篇真实案卷底稿交叉印证，帮助读者建立穿透式金融认知。
          </p>
        </div>
      </div>
    </div>
  );
};
