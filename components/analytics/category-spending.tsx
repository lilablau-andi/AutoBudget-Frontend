"use client";

import * as React from "react";
import { Cell, Label, Pie, PieChart } from "recharts";
import { format, subDays } from "date-fns";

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
import { useCategories } from "@/hooks/use-categories";
import { Category } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";

const getSlug = (name: string) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

export function CategorySpending() {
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

  const { data: categoryList = [] } = useCategories();

  const pieData = React.useMemo(() => {
    const totals: Record<string, number> = {};
    data.forEach((item) => {
      Object.entries(item.values).forEach(([cat, val]) => {
        totals[cat] = (totals[cat] || 0) + val;
      });
    });
    return Object.entries(totals)
      .map(([cat, sum]) => ({
        category: cat,
        sum: sum,
        fill: `var(--color-${getSlug(cat)})`,
      }))
      .sort((a, b) => b.sum - a.sum);
  }, [data]);

  const totalSpending = React.useMemo(() => {
    return pieData.reduce((acc, curr) => acc + curr.sum, 0);
  }, [pieData]);

  const chartConfig = React.useMemo(() => {
    const config: ChartConfig = {
      sum: {
        label: "Gesamt",
      },
    };
    pieData.forEach((item, index) => {
      const categoryInfo = categoryList.find(
        (c: Category) => getSlug(c.name) === getSlug(item.category),
      );

      config[getSlug(item.category)] = {
        label: categoryInfo?.name || item.category,
        color: `var(--chart-${(index % 5) + 1})`,
      };
    });
    return config;
  }, [pieData, categoryList]);

  return (
    <Card className="flex flex-col col-span-4 lg:col-span-1">
      <CardHeader className="items-center pb-0">
        <CardTitle>Verteilung</CardTitle>
        <CardDescription>Letzte 30 Tage</CardDescription>
      </CardHeader>
      <CardContent className="flex-1 pb-0">
        {loading ? (
          <Skeleton className="mx-auto aspect-square h-[200px]" />
        ) : pieData.length === 0 ? (
          <div className="h-[200px] w-full flex items-center justify-center text-muted-foreground text-sm">
            Keine Daten
          </div>
        ) : (
          <ChartContainer
            config={chartConfig}
            className="mx-auto aspect-square max-h-[250px]"
          >
            <PieChart>
              <ChartTooltip
                cursor={false}
                content={
                  <ChartTooltipContent
                    hideLabel
                    formatter={(value, name) => (
                      <div className="flex flex-1 justify-between gap-4 items-center min-w-[120px]">
                        <span className="text-muted-foreground">{name}</span>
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
              <Pie
                data={pieData}
                dataKey="sum"
                nameKey="category"
                innerRadius={60}
                strokeWidth={5}
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
                <Label
                  content={({ viewBox }) => {
                    if (viewBox && "cx" in viewBox && "cy" in viewBox) {
                      return (
                        <text
                          x={viewBox.cx}
                          y={viewBox.cy}
                          textAnchor="middle"
                          dominantBaseline="middle"
                        >
                          <tspan
                            x={viewBox.cx}
                            y={viewBox.cy}
                            className="fill-foreground text-xl font-bold"
                          >
                            €{totalSpending.toLocaleString("de-DE")}
                          </tspan>
                          <tspan
                            x={viewBox.cx}
                            y={(viewBox.cy || 0) + 24}
                            className="fill-muted-foreground"
                          >
                            Gesamt
                          </tspan>
                        </text>
                      );
                    }
                  }}
                />
              </Pie>
            </PieChart>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  );
}
