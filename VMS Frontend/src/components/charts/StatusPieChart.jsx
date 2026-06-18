import React from 'react'
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
} from 'recharts'

const COLORS = {
  approved: '#10b981',
  rejected: '#f43f5e',
  pending: '#f59e0b',
  blacklisted: '#8b5cf6'
}

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const data = payload[0]
    const color = COLORS[data.name?.toLowerCase()] || '#6c7293'
    return (
      <div className="bg-[#0f1118]/95 backdrop-blur-md border border-white/10 rounded-xl px-4 py-3 shadow-2xl">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: color }}></span>
          <span className="text-xs font-bold text-white capitalize">{data.name}</span>
        </div>
        <p className="text-lg font-extrabold text-white mt-1">{data.value}</p>
      </div>
    )
  }
  return null
}

const StatusPieChart = ({ data }) => {
  if (!data || !data.length) return null

  const total = data.reduce((sum, item) => sum + (item.value || 0), 0)

  return (
    <div className="w-full">
      {/* Chart */}
      <div className="h-52 w-full relative group">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={total === 0 ? [{ name: 'Empty', value: 1 }] : data}
              cx="50%"
              cy="50%"
              innerRadius={55}
              outerRadius={75}
              paddingAngle={total === 0 ? 0 : 4}
              dataKey="value"
              animationDuration={1200}
              animationEasing="ease-out"
              stroke="none"
            >
              {total === 0 ? (
                <Cell className="fill-slate-100 dark:fill-white/5" />
              ) : (
                data.map((entry, index) => (
                  <Cell 
                    key={`cell-${index}`} 
                    fill={COLORS[entry.name.toLowerCase()] || '#6c7293'} 
                    className="cursor-pointer transition-opacity duration-300 hover:opacity-80"
                  />
                ))
              )}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>

        {/* Center Label */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center pointer-events-none transition-all duration-500 group-hover:scale-105">
          <p className="text-3xl font-extrabold text-slate-800 dark:text-white leading-none tracking-tight">
            {total}
          </p>
          <p className="text-[9px] uppercase font-bold text-slate-400 dark:text-gray-500 tracking-[0.2em] mt-1">Total</p>
        </div>
      </div>

      {/* Legend - moved up with margin */}
      <div className="flex flex-wrap justify-center gap-x-5 gap-y-1.5 mt-2 mb-2">
        {data.map((entry, i) => (
          <div key={i} className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: COLORS[entry.name.toLowerCase()] || '#6c7293' }}></span>
            <span className="text-[10px] font-bold text-slate-400 dark:text-gray-500 capitalize">{entry.name}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

export default StatusPieChart
