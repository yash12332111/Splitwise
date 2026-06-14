import { useMemo } from 'react'
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { GlassCard } from '@/phase1/components/layout/GlassCard'
import { formatCurrency } from '@/phase1/lib/utils'
import { EXPENSE_CATEGORIES } from '@/phase1/lib/types'
import type { ExpenseCategory } from '@/phase1/lib/types'
import type { ExpenseWithDetails } from '@/phase4/hooks/useExpenses'
import { BarChart3 } from 'lucide-react'

// ── Color palette for pie chart slices ─────────────────────
const CATEGORY_COLORS: Record<ExpenseCategory, string> = {
  general:       '#6366f1',
  food:          '#f97316',
  travel:        '#06b6d4',
  utilities:     '#eab308',
  entertainment: '#ec4899',
  shopping:      '#8b5cf6',
  rent:          '#10b981',
  health:        '#ef4444',
  other:         '#64748b',
}

interface SpendingAnalyticsProps {
  expenses: ExpenseWithDetails[]
}

export function SpendingAnalytics({ expenses }: SpendingAnalyticsProps) {
  // ── Aggregate by category ───────────────────────────────
  const { chartData, totalSpent } = useMemo(() => {
    const categoryTotals: Record<string, number> = {}

    for (const exp of expenses) {
      const cat = (exp.category as ExpenseCategory) || 'general'
      categoryTotals[cat] = (categoryTotals[cat] ?? 0) + Number(exp.amount)
    }

    const data = Object.entries(categoryTotals)
      .map(([key, value]) => {
        const catInfo = EXPENSE_CATEGORIES.find(c => c.value === key)
        return {
          name: catInfo ? `${catInfo.emoji} ${catInfo.label}` : key,
          value: Math.round(value * 100) / 100,
          color: CATEGORY_COLORS[key as ExpenseCategory] ?? '#64748b',
          category: key as ExpenseCategory,
        }
      })
      .sort((a, b) => b.value - a.value)

    const total = data.reduce((sum, d) => sum + d.value, 0)
    return { chartData: data, totalSpent: total }
  }, [expenses])

  // ── Empty state ──────────────────────────────────────────
  if (expenses.length === 0 || chartData.length === 0) {
    return (
      <GlassCard>
        <div className="text-center py-8">
          <BarChart3 className="w-10 h-10 text-white/15 mx-auto mb-3" />
          <p className="text-sm text-white/35">No spending data yet</p>
          <p className="text-xs text-white/20 mt-1">Add expenses to see your analytics</p>
        </div>
      </GlassCard>
    )
  }

  return (
    <GlassCard>
      {/* Header */}
      <div className="flex items-center gap-3 mb-5">
        <div
          className="w-9 h-9 rounded-xl flex items-center justify-center"
          style={{ background: 'linear-gradient(135deg, #8b5cf6, #6366f1)' }}
        >
          <BarChart3 className="w-4 h-4 text-white" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-white/80">Spending Analytics</h3>
          <p className="text-xs text-white/40">
            Total: {formatCurrency(totalSpent)} across {expenses.length} expense{expenses.length !== 1 ? 's' : ''}
          </p>
        </div>
      </div>

      {/* Donut Chart */}
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              innerRadius={55}
              outerRadius={90}
              paddingAngle={3}
              dataKey="value"
              strokeWidth={0}
              animationBegin={0}
              animationDuration={800}
            >
              {chartData.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={entry.color}
                  style={{ filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.3))' }}
                />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                background: 'rgba(15, 10, 40, 0.95)',
                border: '1px solid rgba(255,255,255,0.15)',
                borderRadius: '12px',
                padding: '8px 14px',
                backdropFilter: 'blur(12px)',
              }}
              itemStyle={{ color: 'rgba(255,255,255,0.85)', fontSize: '13px' }}
              formatter={(value: any) => [formatCurrency(Number(value)), 'Amount']}
            />
            <Legend
              verticalAlign="bottom"
              height={36}
              iconType="circle"
              iconSize={8}
              wrapperStyle={{ fontSize: '11px', color: 'rgba(255,255,255,0.5)' }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Category breakdown list */}
      <div className="mt-4 space-y-2">
        {chartData.map(entry => {
          const pct = totalSpent > 0 ? ((entry.value / totalSpent) * 100).toFixed(1) : '0'
          return (
            <div key={entry.category} className="flex items-center gap-3">
              <div
                className="w-3 h-3 rounded-full flex-shrink-0"
                style={{ background: entry.color }}
              />
              <span className="text-xs text-white/60 flex-1 truncate">{entry.name}</span>
              <span className="text-xs font-semibold text-white/80">{formatCurrency(entry.value)}</span>
              <span className="text-[10px] text-white/35 w-10 text-right">{pct}%</span>
            </div>
          )
        })}
      </div>
    </GlassCard>
  )
}
