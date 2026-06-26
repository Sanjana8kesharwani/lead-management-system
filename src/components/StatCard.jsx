import React from 'react';

export default function StatCard({ 
  title, 
  value, 
  icon: Icon, 
  description, 
  trend, 
  trendType = 'neutral', 
  color = 'indigo' 
}) {
  // Define color mappings for background and border highlights
  const colorMaps = {
    indigo: {
      iconBg: 'bg-indigo-500/10 text-indigo-400',
      border: 'hover:border-indigo-500/30',
    },
    violet: {
      iconBg: 'bg-violet-500/10 text-violet-400',
      border: 'hover:border-violet-500/30',
    },
    emerald: {
      iconBg: 'bg-emerald-500/10 text-emerald-400',
      border: 'hover:border-emerald-500/30',
    },
    rose: {
      iconBg: 'bg-rose-500/10 text-rose-400',
      border: 'hover:border-rose-500/30',
    },
    amber: {
      iconBg: 'bg-amber-500/10 text-amber-400',
      border: 'hover:border-amber-500/30',
    },
    cyan: {
      iconBg: 'bg-cyan-500/10 text-cyan-400',
      border: 'hover:border-cyan-500/30',
    }
  };

  const currentColors = colorMaps[color] || colorMaps.indigo;

  return (
    <div className={`glass-card glass-card-hover rounded-2xl p-6 flex flex-col justify-between ${currentColors.border}`}>
      <div className="flex items-center justify-between mb-4">
        <span className="text-sm font-medium text-slate-400">{title}</span>
        {Icon && (
          <div className={`p-2.5 rounded-xl ${currentColors.iconBg}`}>
            <Icon size={20} className="stroke-[2px]" />
          </div>
        )}
      </div>
      
      <div>
        <h3 className="text-3xl font-bold text-white tracking-tight leading-none mb-2">
          {value}
        </h3>
        
        {(description || trend) && (
          <div className="flex items-center text-xs mt-1">
            {trend && (
              <span className={`font-semibold mr-1.5 ${
                trendType === 'positive' ? 'text-emerald-400' : 
                trendType === 'negative' ? 'text-rose-400' : 'text-slate-400'
              }`}>
                {trend}
              </span>
            )}
            {description && <span className="text-slate-400">{description}</span>}
          </div>
        )}
      </div>
    </div>
  );
}
