import React, { useMemo, useState, useRef, useEffect } from 'react';
import type { WeightEntry } from '../types';

interface WeightChartProps {
  data: WeightEntry[];
}

const WeightChart: React.FC<WeightChartProps> = ({ data }) => {
    const [tooltip, setTooltip] = useState<{ x: number; y: number; entry: WeightEntry } | null>(null);
    const svgRef = useRef<SVGSVGElement>(null);
    const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

    useEffect(() => {
        const resizeObserver = new ResizeObserver(entries => {
            if (entries[0]) {
                const { width, height } = entries[0].contentRect;
                setDimensions({ width, height });
            }
        });
        if (svgRef.current) {
            resizeObserver.observe(svgRef.current);
        }
        return () => resizeObserver.disconnect();
    }, []);

    // FIX: Moved padding constant to the component scope so it's accessible by the JSX in the return statement.
    const padding = { top: 10, right: 10, bottom: 20, left: 35 };

    const { points, path, yAxisLabels } = useMemo(() => {
        if (data.length < 2 || dimensions.width === 0) {
            return { points: [], path: '', yAxisLabels: [] };
        }

        const chartWidth = dimensions.width - padding.left - padding.right;
        const chartHeight = dimensions.height - padding.top - padding.bottom;

        const weights = data.map(d => d.weight);
        const minWeight = Math.min(...weights);
        const maxWeight = Math.max(...weights);
        const weightRange = maxWeight - minWeight;

        const yMin = Math.floor(minWeight - weightRange * 0.1);
        const yMax = Math.ceil(maxWeight + weightRange * 0.1);

        const timeStamps = data.map(d => new Date(d.date).getTime());
        const minTime = Math.min(...timeStamps);
        const maxTime = Math.max(...timeStamps);
        const timeRange = maxTime - minTime;

        const xScale = (time: number) => timeRange > 0 ? padding.left + ((time - minTime) / timeRange) * chartWidth : padding.left + chartWidth / 2;
        const yScale = (weight: number) => padding.top + chartHeight - (((weight - yMin) / (yMax - yMin)) * chartHeight);

        const calculatedPoints = data.map(entry => ({
            x: xScale(new Date(entry.date).getTime()),
            y: yScale(entry.weight),
            entry
        }));

        const calculatedPath = calculatedPoints
            .map((p, i) => (i === 0 ? 'M' : 'L') + `${p.x},${p.y}`)
            .join(' ');

        const numLabels = 4;
        const yLabels = Array.from({ length: numLabels + 1 }, (_, i) => {
            const val = yMin + (i * (yMax - yMin)) / numLabels;
            return { y: yScale(val), value: val.toFixed(1) };
        });

        return { points: calculatedPoints, path: calculatedPath, yAxisLabels: yLabels };
    // FIX: Added padding to the dependency array.
    }, [data, dimensions, padding]);

    return (
        <div className="w-full h-full relative">
            <svg ref={svgRef} width="100%" height="100%">
                <defs>
                    <linearGradient id="lineGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#22d3ee" />
                        <stop offset="100%" stopColor="#06b6d4" />
                    </linearGradient>
                     <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#0e7490" stopOpacity="0.4"/>
                        <stop offset="100%" stopColor="#164e63" stopOpacity="0"/>
                    </linearGradient>
                </defs>

                {/* Y-Axis Labels and Grid Lines */}
                {yAxisLabels.map(({ y, value }) => (
                    <g key={value}>
                        <text x={padding.left - 8} y={y} dy="0.32em" textAnchor="end" className="text-xs fill-slate-500">{value}</text>
                        <line x1={padding.left} y1={y} x2={dimensions.width - padding.right} y2={y} className="stroke-slate-700/50" strokeWidth="1" />
                    </g>
                ))}

                {/* Area under line */}
                {path && (
                    <path
                        d={`${path} V ${dimensions.height - padding.bottom} H ${points[0]?.x || 0} Z`}
                        fill="url(#areaGradient)"
                    />
                )}
                
                {/* Line Path */}
                {path && <path d={path} fill="none" stroke="url(#lineGradient)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />}

                {/* Data Points */}
                {points.map((p, i) => (
                    <circle
                        key={i}
                        cx={p.x}
                        cy={p.y}
                        r="8"
                        fill="transparent"
                        onMouseOver={() => setTooltip(p)}
                        onMouseOut={() => setTooltip(null)}
                    />
                ))}
            </svg>
            
            {tooltip && (
                <div 
                    className="absolute bg-slate-900 text-white text-xs rounded-md p-2 shadow-lg border border-slate-700 pointer-events-none transform -translate-x-1/2 -translate-y-[calc(100%+10px)]"
                    style={{ left: tooltip.x, top: tooltip.y }}
                >
                    <div><strong>{tooltip.entry.weight} kg</strong></div>
                    <div>{new Date(tooltip.entry.date).toLocaleDateString()}</div>
                </div>
            )}
        </div>
    );
};

export default WeightChart;