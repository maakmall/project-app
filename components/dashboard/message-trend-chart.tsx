"use client";

import * as React from "react";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";

import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { type ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

type Point = { date: string; messages: number };

const RANGES = [
  { value: "7", label: "7 days" },
  { value: "30", label: "30 days" },
  { value: "90", label: "90 days" },
] as const;

const chartConfig = {
  messages: { label: "Messages", color: "var(--primary)" },
} satisfies ChartConfig;

// Dates arrive as YYYY-MM-DD in the owner's time zone; format them without shifting the day.
const formatDay = (value: string, withYear = false) =>
  new Intl.DateTimeFormat("en-GB", {
    timeZone: "UTC",
    day: "numeric",
    month: "short",
    ...(withYear ? { year: "numeric" } : {}),
  }).format(new Date(`${value}T00:00:00Z`));

export function MessageTrendChart({ data }: { data: Point[] }) {
  const [range, setRange] = React.useState<string>("30");
  const visible = React.useMemo(() => data.slice(-Number(range)), [data, range]);
  const total = visible.reduce((sum, p) => sum + p.messages, 0);
  const label = RANGES.find((r) => r.value === range)?.label ?? "";

  return (
    <Card className="@container/card">
      <CardHeader>
        <CardTitle>Incoming messages</CardTitle>
        <CardDescription>
          {total} message{total === 1 ? "" : "s"} from the Contact page in the last {label}
        </CardDescription>
        <CardAction>
          <ToggleGroup
            type="single"
            size="sm"
            variant="outline"
            value={range}
            onValueChange={(v) => v && setRange(v)}
            aria-label="Time range"
          >
            {RANGES.map((r) => (
              <ToggleGroupItem key={r.value} value={r.value} className="cursor-pointer px-2.5 text-xs">
                {r.value}d
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </CardAction>
      </CardHeader>
      <CardContent className="px-2 sm:px-6">
        <ChartContainer config={chartConfig} className="aspect-auto h-[220px] w-full">
          <BarChart data={visible} margin={{ left: 0, right: 8 }}>
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="date"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              minTickGap={24}
              tickFormatter={(v) => formatDay(v)}
            />
            <YAxis allowDecimals={false} tickLine={false} axisLine={false} width={28} />
            <ChartTooltip
              cursor={{ fill: "var(--muted)", opacity: 0.6 }}
              content={<ChartTooltipContent labelFormatter={(v) => formatDay(String(v), true)} indicator="dot" />}
            />
            <Bar dataKey="messages" fill="var(--color-messages)" radius={[4, 4, 0, 0]} maxBarSize={28} />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
