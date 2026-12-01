import React, { useMemo } from 'react';
import QRCode from 'qrcode';

interface QrCodePanelProps {
  value: string;
  size?: number;
  label?: string;
}

/**
 * Pure client-side declarative SVG QR code renderer.
 * Zero external network calls and zero dangerouslySetInnerHTML usage.
 */
export const QrCodePanel: React.FC<QrCodePanelProps> = ({
  value,
  size = 148,
  label = '扫描二维码直达链接',
}) => {
  const qrData = useMemo(() => {
    if (!value) return null;
    try {
      const qr = QRCode.create(value, { errorCorrectionLevel: 'M' });
      const moduleCount = qr.modules.size;
      const parts: string[] = [];

      for (let row = 0; row < moduleCount; row += 1) {
        for (let col = 0; col < moduleCount; col += 1) {
          if (qr.modules.get(row, col)) {
            parts.push(`M${col},${row}h1v1h-1z`);
          }
        }
      }

      return {
        moduleCount,
        pathData: parts.join(''),
      };
    } catch {
      return null;
    }
  }, [value]);

  if (!qrData) {
    return (
      <div
        style={{ width: size, height: size }}
        className="rounded-xl bg-white border border-stone-200 flex items-center justify-center text-[11px] text-stone-400 text-center p-3"
      >
        暂无可用链接
      </div>
    );
  }

  const quietZone = 2;
  const viewBoxSize = qrData.moduleCount + quietZone * 2;

  return (
    <div
      className="rounded-xl bg-white border border-stone-200 p-2 inline-flex items-center justify-center shrink-0"
      role="img"
      aria-label={label}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${viewBoxSize} ${viewBoxSize}`}
        shapeRendering="crispEdges"
        className="block"
      >
        <rect width={viewBoxSize} height={viewBoxSize} fill="#FFFFFF" />
        <g transform={`translate(${quietZone}, ${quietZone})`}>
          <path d={qrData.pathData} fill="#1C1917" />
        </g>
      </svg>
    </div>
  );
};
