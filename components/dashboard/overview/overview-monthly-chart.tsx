"use client"

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts"
import { TrendingDown, TrendingUp } from "lucide-react"

import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import { formatCurrency } from "@/lib/format-currency"
import { cn } from "@/lib/utils"

export interface MonthlyRevenue {
  mes: string
  receita: number
}

const chartConfig = {
  receita: {
    label: "Receita",
    color: "var(--primary)",
  },
} satisfies ChartConfig

const monthLabels: Record<string, string> = {
  "01": "Jan",
  "02": "Fev",
  "03": "Mar",
  "04": "Abr",
  "05": "Mai",
  "06": "Jun",
  "07": "Jul",
  "08": "Ago",
  "09": "Set",
  "10": "Out",
  "11": "Nov",
  "12": "Dez",
}

function formatMonth(mes: string) {
  const [, month] = mes.split("-")
  return monthLabels[month] ?? mes
}

function calcGrowth(data: MonthlyRevenue[]) {
  if (data.length < 2) return null
  const current = data[data.length - 1]?.receita ?? 0
  const previous = data[data.length - 2]?.receita ?? 0
  if (previous === 0) return current > 0 ? 100 : 0
  return Math.round(((current - previous) / previous) * 100)
}

interface OverviewMonthlyChartProps {
  data: MonthlyRevenue[]
}

export function OverviewMonthlyChart({ data }: OverviewMonthlyChartProps) {
  const chartData = data.slice(-6).map((item) => ({
    ...item,
    label: formatMonth(item.mes),
  }))
  const growth = calcGrowth(data.slice(-6))
  const total = chartData.reduce((sum, item) => sum + item.receita, 0)

  return (
    <div className="flex h-full flex-col rounded-2xl border border-border bg-card">
      <div className="border-b border-border px-5 py-5 sm:px-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold">Receita mensal</h3>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Últimos {chartData.length} meses
            </p>
          </div>
          {growth !== null ? (
            <span
              className={cn(
                "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium",
                growth >= 0
                  ? "bg-primary/15 text-primary-foreground"
                  : "bg-destructive/10 text-destructive",
              )}
            >
              {growth >= 0 ? (
                <TrendingUp className="size-3" />
              ) : (
                <TrendingDown className="size-3" />
              )}
              {growth >= 0 ? "+" : ""}
              {growth}% vs mês anterior
            </span>
          ) : null}
        </div>
        <p className="mt-4 text-2xl font-semibold tracking-tight">
          {formatCurrency(total)}
        </p>
      </div>

      <div className="flex flex-1 items-center px-2 py-4 sm:px-4">
        {chartData.length === 0 ? (
          <p className="w-full py-10 text-center text-sm text-muted-foreground">
            Ainda sem receita registrada
          </p>
        ) : (
          <ChartContainer config={chartConfig} className="aspect-auto h-[220px] w-full">
            <BarChart data={chartData} barCategoryGap="20%">
              <CartesianGrid vertical={false} strokeDasharray="3 3" />
              <XAxis
                dataKey="label"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
              />
              <YAxis hide />
              <ChartTooltip
                cursor={{ fill: "var(--muted)", opacity: 0.4 }}
                content={
                  <ChartTooltipContent
                    formatter={(value) => formatCurrency(Number(value))}
                  />
                }
              />
              <Bar
                dataKey="receita"
                fill="var(--color-receita)"
                radius={[6, 6, 0, 0]}
                maxBarSize={48}
              />
            </BarChart>
          </ChartContainer>
        )}
      </div>
    </div>
  )
}
