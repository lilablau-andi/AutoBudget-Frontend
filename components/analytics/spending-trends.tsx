"use client";

import * as React from "react";
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { format, subDays } from "date-fns";
import { de } from "date-fns/locale";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { useCategoryAnalytics } from "@/hooks/use-analytics";
import { Skeleton } from "@/components/ui/skeleton";

const chartConfig = {
  total: {
    label: "Ausgaben",
    color: "var(--chart-1)",
  },
} satisfies ChartConfig;

export function SpendingTrends() {
  const dateRange = React.useMemo(
    () => ({
      from: subDays(new Date(), 30),
      to: new Date(),
    }),
    [],
  );

  const startStr = format(dateRange.from, "yyyy-MM-dd");
  const endStr = format(dateRange.to, "yyyy-MM-dd");

  const { data = [], isLoading: loading } = useCategoryAnalytics(
    startStr,
    endStr,
    "day",
    undefined,
    "expense",
  );

  const chartData = React.useMemo(() => {
    return data.map((item) => ({
      date: item.date,
      total: item.total,
    }));
  }, [data]);

  return (
    <Card className="col-span-4 lg:col-span-3">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <div className="grid gap-1">
          <CardTitle>Ausgaben Trend</CardTitle>
          <CardDescription>
            Tägliche Ausgaben in den letzten 30 Tagen
          </CardDescription>
        </div>
      </CardHeader>
      <CardContent className="px-2 pt-4 sm:px-6 sm:pt-6">
        {loading ? (
          <Skeleton className="h-[250px] w-full" />
        ) : chartData.length === 0 ? (
          <div className="h-[250px] w-full flex items-center justify-center text-muted-foreground">
            Keine Daten verfügbar
          </div>
        ) : (
          <ChartContainer config={chartConfig} className="h-[250px] w-full">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="fillTotal" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="red" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="red" stopOpacity={0.2} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} strokeDasharray="3 3" />
              <XAxis
                dataKey="date"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                minTickGap={32}
                tickFormatter={(value) => {
                  return format(new Date(value), "d. MMM", { locale: de });
                }}
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                tickFormatter={(value) => `€${value}`}
              />
              <ChartTooltip
                cursor={false}
                content={
                  <ChartTooltipContent
                    indicator="dot"
                    labelFormatter={(value) => {
                      return format(new Date(value), "dd.MM.yyyy", {
                        locale: de,
                      });
                    }}
                    formatter={(value) => (
                      <div className="flex flex-1 justify-between gap-4 items-center min-w-[120px]">
                        <span className="text-muted-foreground">Ausgaben</span>
                        <span className="font-mono font-medium tabular-nums text-foreground">
                          {new Intl.NumberFormat("de-DE", {
                            style: "currency",
                            currency: "EUR",
                          }).format(value as number)}
                        </span>
                      </div>
                    )}
                  />
                }
              />
              <Area
                dataKey="total"
                type="monotone"
                fill="url(#fillTotal)"
                fillOpacity={0.4}
                stroke="var(--color-total)"
                strokeWidth={2}
                stackId="a"
              />
            </AreaChart>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  );
}
