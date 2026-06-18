import React from 'react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell
} from 'recharts'

const VisitorBarChart = ({ data }) => {
  if (!data || !data.length) return null

  const maxValue = Math.max(...data.map(d => d.count || 0))

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="barGradientActive" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.9} />
              <stop offset="100%" stopColor="#3b82f6" stopOpacity={0.3} />
            </linearGradient>
            <linearGradient id="barGradientDefault" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.4} />
              <stop offset="100%" stopColor="#3b82f6" stopOpacity={0.08} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="currentColor" opacity={0.04} className="text-gray-500" />
          <XAxis 
            dataKey={(d) => {
              const dateStr = d.visit_date || d.date
              if (!dateStr) return ''
              const date = new Date(dateStr)
              return date.toLocaleDateString('en', { weekday: 'short' })
            }}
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
            cursor={{ fill: 'rgba(59, 130, 246, 0.04)', radius: 8 }}
            contentStyle={{ 
              backgroundColor: 'rgba(15, 17, 24, 0.95)', 
              border: '1px solid rgba(255, 255, 255, 0.08)',
              borderRadius: '12px',
              fontSize: '11px',
              fontWeight: '700',
              color: '#fff',
              padding: '10px 14px',
              boxShadow: '0 20px 40px -12px rgba(0, 0, 0, 0.4)',
            }}
            itemStyle={{ color: '#3b82f6', textTransform: 'uppercase', letterSpacing: '0.05em' }}
          />
          <Bar 
            dataKey="count" 
            radius={[8, 8, 2, 2]}
            animationDuration={1500}
            animationEasing="ease-out"
            barSize={28}
          >
            {data.map((entry, index) => (
              <Cell 
                key={`cell-${index}`} 
                fill={(entry.count || 0) === maxValue ? 'url(#barGradientActive)' : 'url(#barGradientDefault)'}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

export default VisitorBarChart
