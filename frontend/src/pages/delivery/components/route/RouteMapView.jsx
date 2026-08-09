import React, { useMemo } from 'react';
import { Home } from 'lucide-react';

const STATUS_COLOR = {
  pending: '#94A3B8',
  'in-progress': '#F59E0B',
  done: '#10B981',
};

const PADDING = 28;
const WIDTH = 340;
const HEIGHT = 260;

export default function RouteMapView({ stops, hub, selectedStopId }) {
  const points = useMemo(() => {
    const all = [hub, ...stops];
    const lats = all.map((p) => p.lat);
    const lngs = all.map((p) => p.lng);
    const minLat = Math.min(...lats), maxLat = Math.max(...lats);
    const minLng = Math.min(...lngs), maxLng = Math.max(...lngs);
    const latRange = maxLat - minLat || 1;
    const lngRange = maxLng - minLng || 1;

    const project = (lat, lng) => ({
      x: PADDING + ((lng - minLng) / lngRange) * (WIDTH - PADDING * 2),
      y: PADDING + ((maxLat - lat) / latRange) * (HEIGHT - PADDING * 2),
    });

    return {
      hub: project(hub.lat, hub.lng),
      stops: stops.map((s) => ({ ...s, ...project(s.lat, s.lng) })),
    };
  }, [stops, hub]);

  const pathD = [points.hub, ...points.stops]
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`)
    .join(' ');

  return (
    <div className="bg-white/90 backdrop-blur-md p-4 rounded-2xl border border-slate-200/80 shadow-sm">
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="w-full h-64 rounded-xl bg-slate-50 border border-slate-100">
        <path d={pathD} fill="none" stroke="#CBD5E1" strokeWidth="2" strokeDasharray="4 4" />

        <g>
          <circle cx={points.hub.x} cy={points.hub.y} r="9" fill="#0B1B33" />
          <foreignObject x={points.hub.x - 6} y={points.hub.y - 6} width="12" height="12">
            <Home size={12} color="white" />
          </foreignObject>
        </g>

        {points.stops.map((s, idx) => {
          const isSelected = s.stopId === selectedStopId;
          return (
            <g key={s.stopId}>
              {isSelected && (
                <circle cx={s.x} cy={s.y} r="10" fill={STATUS_COLOR[s.status]} opacity="0.25">
                  <animate attributeName="r" values="10;16;10" dur="1.6s" repeatCount="indefinite" />
                </circle>
              )}
              <circle cx={s.x} cy={s.y} r="9" fill={STATUS_COLOR[s.status]} stroke="white" strokeWidth="2" />
              <text x={s.x} y={s.y + 3.5} textAnchor="middle" fontSize="8" fontWeight="700" fill="white">
                {idx + 1}
              </text>
            </g>
          );
        })}
      </svg>

      <div className="flex flex-wrap items-center gap-4 mt-3 text-[11px] font-semibold text-slate-500">
        <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-[#0B1B33]" /> Hub</span>
        <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-slate-400" /> Pending</span>
        <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> In Progress</span>
        <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Done</span>
      </div>
    </div>
  );
}