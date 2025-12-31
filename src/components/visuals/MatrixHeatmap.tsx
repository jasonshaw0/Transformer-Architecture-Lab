import { useMemo } from 'react';
import type { TokenState } from '../../compute/types';
import type { Matrix } from '../../compute/MatrixUtils';

interface MatrixHeatmapProps {
  data: Matrix;
  rowsLabel?: TokenState[];
  colsLabel?: TokenState[];
  title?: string;
  colorScale?: 'diverging' | 'sequential'; // default diverging
  valueRange?: [number, number]; // [min, max], auto-calc if missing
}

export const MatrixHeatmap: React.FC<MatrixHeatmapProps> = ({
  data,
  rowsLabel,
  colsLabel,
  title,
  colorScale = 'diverging',
  valueRange
}) => {

  // Basic stats for scaling
  const stats = useMemo(() => {
    let min = Infinity;
    let max = -Infinity;
    for (let i = 0; i < data.data.length; i++) {
      const v = data.data[i];
      if (v < min) min = v;
      if (v > max) max = v;
    }
    return { min, max };
  }, [data]);

  const range: [number, number] = valueRange || [stats.min, stats.max];

  // Density-aware sizing: squeeze large matrices to keep the viewport tidy
  const cellSize = useMemo(() => {
    const targetWidth = 720; // px budget for columns
    const targetHeight = 360; // px budget for rows
    const colSize = Math.max(10, Math.min(32, Math.floor(targetWidth / Math.max(1, data.cols))));
    const rowSize = Math.max(14, Math.min(36, Math.floor(targetHeight / Math.max(1, data.rows))));
    return Math.min(colSize, rowSize);
  }, [data.cols, data.rows]);

  const labelWidth = Math.min(140, Math.max(64, cellSize * 2.2));
  const showValues = cellSize >= 22;
  const colLabelStride = data.cols > 28 ? Math.ceil(data.cols / 12) : 1;
  const rowLabelStride = data.rows > 18 ? Math.ceil(data.rows / 12) : 1;

  const getColor = (val: number) => {
    const [min, max] = range;

    if (colorScale === 'sequential') {
      const denom = max - min || 1;
      const norm = Math.min(1, Math.max(0, (val - min) / denom));
      const l = 96 - (norm * 40); // 96% -> 56%
      const s = 20 + norm * 60;   // 20% -> 80%
      return `hsl(142, ${s}%, ${l}%)`;
    }

    const absMax = Math.max(Math.abs(min), Math.abs(max), 1e-6);
    const strength = Math.min(1, Math.abs(val) / absMax);
    const alpha = 0.2 + strength * 0.8;
    return val < 0
      ? `rgba(59, 130, 246, ${alpha})`
      : `rgba(239, 68, 68, ${alpha})`;
  };

  const renderColLabel = (c: number) => {
    if (colLabelStride > 1 && c % colLabelStride !== 0) return '';
    return colsLabel ? colsLabel[c]?.token ?? c : c;
  };

  const renderRowLabel = (r: number) => {
    if (rowLabelStride > 1 && r % rowLabelStride !== 0) return '';
    return rowsLabel ? rowsLabel[r]?.token ?? r : r;
  };

  const divergingBound = Math.max(Math.abs(range[0]), Math.abs(range[1]), 1e-6);

  return (
    <div className="heatmap-shell">
      {title && <h4 className="heatmap-title">{title}</h4>}

      <div className="heatmap-frame" style={{ maxHeight: 520 }}>
        <div
          className="heatmap-grid"
          style={{
            gridTemplateColumns: `${labelWidth}px repeat(${data.cols}, ${cellSize}px)`,
            gridAutoRows: `${cellSize}px`,
          }}
        >
          <div className="heatmap-corner" aria-hidden>
            {data.rows}x{data.cols}
          </div>

          {Array.from({ length: data.cols }).map((_, c) => (
            <div key={`col-${c}`} className="heatmap-col-header" title={colsLabel ? colsLabel[c]?.token : `${c}`}>
              <span className="heatmap-col-text">{renderColLabel(c)}</span>
            </div>
          ))}

          {Array.from({ length: data.rows }).map((_, r) => (
            <div key={`row-${r}`} className="heatmap-row">
              <div className="heatmap-row-label" title={rowsLabel ? rowsLabel[r]?.token : `${r}`}>
                {renderRowLabel(r)}
              </div>
              {Array.from({ length: data.cols }).map((_, c) => {
                const idx = r * data.cols + c;
                const val = data.data[idx];
                const textColor = colorScale === 'sequential'
                  ? (val > (range[0] + (range[1] - range[0]) * 0.65) ? '#0b1f10' : 'var(--text-primary)')
                  : (Math.abs(val) > divergingBound * 0.45 ? '#0b1f10' : 'var(--text-primary)');

                return (
                  <div
                    key={`cell-${r}-${c}`}
                    className="heatmap-cell"
                    style={{
                      backgroundColor: getColor(val),
                      color: textColor,
                      minWidth: `${cellSize}px`,
                      minHeight: `${cellSize}px`,
                    }}
                    title={`Row ${r}, Col ${c}: ${val.toFixed(4)}`}
                  >
                    {showValues ? val.toFixed(1) : ''}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
