"use client"

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Line,
  Pie,
  PieChart,
  XAxis,
  YAxis,
} from "recharts"

import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"

const tooltipStyle =
  "rounded-lg border border-border bg-popover px-2.5 py-1.5 text-[0.7rem] shadow-lg"

export function TrendAreaChart({
  data,
  dataKey,
  label,
  prefix = "",
  height = "h-64",
  color = "var(--chart-1)",
}: {
  data: Record<string, string | number>[]
  dataKey: string
  label: string
  prefix?: string
  height?: string
  color?: string
}) {
  const config: ChartConfig = {
    [dataKey]: { label, color },
  }

  return (
    <ChartContainer config={config} className={`${height} w-full aspect-auto`}>
      <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id={`fill-${dataKey}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.35} />
            <stop offset="100%" stopColor={color} stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" vertical={false} />
        <XAxis
          dataKey="month"
          tickLine={false}
          axisLine={false}
          tickMargin={10}
          fontSize={11}
        />
        <YAxis
          tickLine={false}
          axisLine={false}
          width={48}
          fontSize={11}
          tickFormatter={(value: number) => {
            if (!prefix) return String(value)
            if (value >= 1000) {
              const thousands = value / 1000
              return `${prefix}${Number.isInteger(thousands) ? thousands : thousands.toFixed(1)}k`
            }
            return `${prefix}${value}`
          }}
        />
        <ChartTooltip
          content={
            <ChartTooltipContent
              className={tooltipStyle}
              formatter={(value) =>
                prefix
                  ? `${prefix}${Number(value).toLocaleString()}`
                  : Number(value).toLocaleString()
              }
            />
          }
        />
        <Area
          type="monotone"
          dataKey={dataKey}
          stroke={color}
          strokeWidth={2.2}
          fill={`url(#fill-${dataKey})`}
        />
      </AreaChart>
    </ChartContainer>
  )
}

export function BookingsRevenueChart({
  data,
}: {
  data: { month: string; bookings: number; revenue: number }[]
}) {
  const config: ChartConfig = {
    bookings: { label: "Bookings", color: "var(--chart-1)" },
    revenue: { label: "Revenue", color: "var(--chart-2)" },
  }

  return (
    <ChartContainer config={config} className="aspect-auto h-72 w-full">
      <ComposedChart data={data} margin={{ top: 8, right: 0, left: -8, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} />
        <XAxis
          dataKey="month"
          tickLine={false}
          axisLine={false}
          tickMargin={10}
          fontSize={11}
        />
        <YAxis
          yAxisId="left"
          tickLine={false}
          axisLine={false}
          width={36}
          fontSize={11}
        />
        <YAxis
          yAxisId="right"
          orientation="right"
          tickLine={false}
          axisLine={false}
          width={50}
          fontSize={11}
          tickFormatter={(value: number) => {
            if (value >= 1000) {
              const thousands = value / 1000
              return `$${Number.isInteger(thousands) ? thousands : thousands.toFixed(1)}k`
            }
            return `$${value}`
          }}
        />
        <ChartTooltip content={<ChartTooltipContent className={tooltipStyle} />} />
        <Bar
          yAxisId="left"
          dataKey="bookings"
          fill="var(--chart-1)"
          radius={[5, 5, 0, 0]}
          maxBarSize={34}
        />
        <Line
          yAxisId="right"
          type="monotone"
          dataKey="revenue"
          stroke="var(--chart-2)"
          strokeWidth={2.4}
          dot={false}
        />
      </ComposedChart>
    </ChartContainer>
  )
}

const statusColors: Record<string, string> = {
  pending: "var(--chart-2)",
  confirmed: "var(--chart-1)",
  ongoing: "var(--chart-3)",
  completed: "var(--chart-4)",
  cancelled: "var(--chart-5)",
}

export function StatusPieChart({
  data,
}: {
  data: { name: string; value: number }[]
}) {
  const config = data.reduce<ChartConfig>((accumulator, entry) => {
    accumulator[entry.name] = {
      label: entry.name,
      color: statusColors[entry.name.toLowerCase()] ?? "var(--chart-1)",
    }
    return accumulator
  }, {})

  return (
    <ChartContainer config={config} className="mx-auto aspect-auto h-64 w-full">
      <PieChart>
        <ChartTooltip
          content={<ChartTooltipContent className={tooltipStyle} nameKey="name" />}
        />
        <Pie
          data={data}
          dataKey="value"
          nameKey="name"
          innerRadius={54}
          outerRadius={86}
          paddingAngle={2}
          strokeWidth={2}
          stroke="var(--background)"
        >
          {data.map((entry) => (
            <Cell
              key={entry.name}
              fill={statusColors[entry.name.toLowerCase()] ?? "var(--chart-1)"}
            />
          ))}
        </Pie>
      </PieChart>
    </ChartContainer>
  )
}

export function CategoryBarChart({
  data,
}: {
  data: { name: string; count: number }[]
}) {
  const rows = data.map((entry) => ({
    ...entry,
    short: entry.name.replace(" Equipment", ""),
  }))
  const config: ChartConfig = {
    count: { label: "Listings", color: "var(--chart-1)" },
  }

  return (
    <ChartContainer config={config} className="aspect-auto h-64 w-full">
      <BarChart
        data={rows}
        layout="vertical"
        margin={{ top: 4, right: 16, left: 8, bottom: 0 }}
      >
        <CartesianGrid strokeDasharray="3 3" horizontal={false} />
        <XAxis type="number" tickLine={false} axisLine={false} fontSize={11} />
        <YAxis
          type="category"
          dataKey="short"
          tickLine={false}
          axisLine={false}
          width={104}
          fontSize={11}
        />
        <ChartTooltip content={<ChartTooltipContent className={tooltipStyle} />} />
        <Bar dataKey="count" fill="var(--chart-1)" radius={[0, 5, 5, 0]} maxBarSize={20} />
      </BarChart>
    </ChartContainer>
  )
}

export function TopEquipmentChart({
  data,
}: {
  data: { name: string; rentals: number; earnings: number }[]
}) {
  const config: ChartConfig = {
    rentals: { label: "Rentals", color: "var(--chart-1)" },
  }

  return (
    <ChartContainer config={config} className="aspect-auto h-64 w-full">
      <BarChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} />
        <XAxis
          dataKey="name"
          tickLine={false}
          axisLine={false}
          tickMargin={8}
          fontSize={10}
          interval={0}
          tickFormatter={(value: string) =>
            value.length > 14 ? `${value.slice(0, 13)}…` : value
          }
        />
        <YAxis
          tickLine={false}
          axisLine={false}
          width={40}
          fontSize={11}
          allowDecimals={false}
        />
        <ChartTooltip content={<ChartTooltipContent className={tooltipStyle} />} />
        <Bar dataKey="rentals" fill="var(--chart-1)" radius={[5, 5, 0, 0]} maxBarSize={40} />
      </BarChart>
    </ChartContainer>
  )
}
