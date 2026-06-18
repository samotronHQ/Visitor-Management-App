import React from 'react'
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts'
import { MdBarChart } from 'react-icons/md'

const MonthlyLineChart = ({ data }) => {
  if (!data || !data.length) {
    return (
      <div className="h-64 w-full flex flex-col items-center justify-center bg-slate-50/50 dark:bg-white/[0.02] rounded-2xl border border-dashed border-slate-200 dark:border-white/10">
        <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-white/5 flex items-center justify-center mb-3">
          <MdBarChart className="text-2xl text-slate-300 dark:text-slate-600" />
        </div>
        <p className="text-[11px] font-bold text-slate-400 dark:text-gray-500 text-center uppercase tracking-widest">
          No Trend Data Available
        </p>
      </div>
    )
  }

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="blueGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.25}/>
              <stop offset="50%" stopColor="#3b82f6" stopOpacity={0.08}/>
              <stop offset="100%" stopColor="#3b82f6" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="currentColor" opacity={0.04} className="text-gray-500" />
          <XAxis 
            dataKey="month" 
            axisLine={false} 
            tickLine={false} 
            tick={{ fontSize: 10, fontWeight: 700, fill: '#94a3b8' }}
            dy={10}
          />
          <YAxis 
            axisLine={false} 
            tickLine={false} 
            tick={{ fontSize: 10, fontWeight: 700, fill: '#94a3b8' }}
            allowDecimals={false}
          />
          <Tooltip 
            contentStyle={{ 
              backgroundColor: 'rgba(15, 17, 24, 0.95)', 
              border: '1px solid rgba(255, 255, 255, 0.08)',
              borderRadius: '16px',
              fontSize: '11px',
              fontWeight: '700',
              color: '#fff',
              padding: '10px 14px',
              boxShadow: '0 20px 40px -12px rgba(0, 0, 0, 0.4)',
            }}
            itemStyle={{ color: '#3b82f6', textTransform: 'uppercase', letterSpacing: '0.05em' }}
            cursor={{ stroke: 'rgba(59, 130, 246, 0.2)', strokeWidth: 2 }}
          />
          <Area 
            type="monotone" 
            dataKey="total" 
            stroke="#3b82f6" 
            strokeWidth={3}
            fillOpacity={1} 
            fill="url(#blueGradient)" 
            animationDuration={1500}
            animationEasing="ease-out"
            dot={{ fill: '#3b82f6', strokeWidth: 0, r: 3 }}
            activeDot={{ fill: '#3b82f6', strokeWidth: 4, stroke: 'rgba(59, 130, 246, 0.2)', r: 6 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}

export default MonthlyLineChart
