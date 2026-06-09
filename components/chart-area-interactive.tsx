"use client"

import * as React from "react"
import { Area, AreaChart, CartesianGrid, XAxis } from "recharts"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import { api } from "@/lib/api"
import { Loader2 } from "lucide-react"

interface DailySale {
  date: string
  desktop: number
  mobile: number
}

interface ChartData {
  date: string
  receita: number
}

const chartConfig = {
  receita: {
    label: "Receita",
    color: "var(--primary)",
  },
} satisfies ChartConfig

export function ChartAreaInteractive() {
  const [data, setData] = React.useState<DailySale[]>([])
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    api.get<{ dailySales: DailySale[] }>("/dashboard")
      .then((d) => setData(d.dailySales || []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const filteredData: ChartData[] = React.useMemo(() => {
    const referenceDate = new Date()
    const startDate = new Date(referenceDate)
    startDate.setDate(startDate.getDate() - 30)

    return data
      .filter((item) => item.date && new Date(item.date) >= startDate)
      .map((item) => ({
        date: item.date,
        receita: item.desktop + item.mobile,
      }))
  }, [data])

  return (
    <Card className="pt-0">
      <CardHeader className="flex items-center gap-2 space-y-0 border-b py-5 sm:flex-row">
        <div className="grid flex-1 gap-1">
          <CardTitle>Vendas por Período</CardTitle>
          <CardDescription>
            Receita diária dos últimos 30 dias
          </CardDescription>
        </div>
      </CardHeader>
      <CardContent className="px-2 pt-4 sm:px-6 sm:pt-6">
        {loading ? (
          <div className="flex items-center justify-center h-[250px]">
            <Loader2 className="w-6 h-6 text-accent animate-spin" />
          </div>
        ) : filteredData.length === 0 ? (
          <div className="flex items-center justify-center h-[250px] text-sm text-muted-foreground">
            Nenhum dado disponível para o período
          </div>
        ) : (
          <ChartContainer
            config={chartConfig}
            className="aspect-auto h-[250px] w-full"
          >
            <AreaChart data={filteredData}>
              <defs>
                <linearGradient id="fillReceita" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--color-receita)" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="var(--color-receita)" stopOpacity={0.1} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} />
              <XAxis
                dataKey="date"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                minTickGap={32}
                tickFormatter={(value) => {
                  const date = new Date(value)
                  return date.toLocaleDateString("pt-BR", { month: "short", day: "numeric" })
                }}
              />
              <ChartTooltip
                cursor={false}
                content={
                  <ChartTooltipContent
                    labelFormatter={(value) =>
                      new Date(value).toLocaleDateString("pt-BR", {
                        month: "short",
                        day: "numeric",
                      })
                    }
                    indicator="dot"
                  />
                }
              />
              <Area
                dataKey="receita"
                type="natural"
                fill="url(#fillReceita)"
                stroke="var(--color-receita)"
                stackId="a"
              />
            </AreaChart>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  )
}