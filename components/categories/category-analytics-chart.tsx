"use client";

import * as React from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Pie,
  PieChart,
  XAxis,
  YAxis,
} from "recharts";
import { format, subDays, differenceInDays, isSameDay } from "date-fns";
import { de } from "date-fns/locale";
import { DateRange } from "react-day-picker";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Tick02Icon,
  UnfoldMoreIcon,
  Calendar02Icon,
  Chart01Icon,
  Chart02Icon,
  PieChartIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

const DAY_OPTIONS = [
  { label: "Letzte 7 Tage", value: 7 },
  { label: "Letzte 30 Tage", value: 30 },
  { label: "Letzte 90 Tage", value: 90 },
  { label: "Letzte 180 Tage", value: 180 },
  { label: "Letztes Jahr", value: 365 },
];

import { useCategoryAnalytics } from "@/hooks/use-analytics";
import { useCategories } from "@/hooks/use-categories";
import { Category } from "@/lib/types";

export function CategoryAnalyticsChart() {
  const [view, setView] = React.useState("area");
  const [groupBy, setGroupBy] = React.useState<"day" | "week" | "month">("day");
  const [dateRange, setDateRange] = React.useState<DateRange | undefined>({
    from: subDays(new Date(), 30),
    to: new Date(),
  });
  const [daysOpen, setDaysOpen] = React.useState(false);

  const startStr = dateRange?.from
    ? format(dateRange.from, "yyyy-MM-dd")
    : format(subDays(new Date(), 30), "yyyy-MM-dd");
  const endStr = dateRange?.to
    ? format(dateRange.to, "yyyy-MM-dd")
    : format(new Date(), "yyyy-MM-dd");

  const { data = [], isLoading: loading } = useCategoryAnalytics(
    startStr,
    endStr,
    groupBy,
    undefined,
    "expense",
  );

  const categories = React.useMemo(() => {
    const cats = new Set<string>();
    data.forEach((item) => {
      Object.keys(item.values).forEach((cat) => cats.add(cat));
    });
    return Array.from(cats);
  }, [data]);

  const chartData = React.useMemo(() => {
    return data.map((item) => {
      const dataPoint: Record<string, any> = { date: item.date };
      // Ensure every category has at least a 0 value to prevent gaps in stacked charts
      categories.forEach((cat) => {
        dataPoint[cat] = item.values[cat] || 0;
      });
      return dataPoint;
    });
  }, [data, categories]);

  const pieData = React.useMemo(() => {
    const totals: Record<string, number> = {};
    data.forEach((item) => {
      Object.entries(item.values).forEach(([cat, val]) => {
        totals[cat] = (totals[cat] || 0) + val;
      });
    });
    return Object.entries(totals).map(([cat, sum]) => ({
      category: cat,
      sum: sum,
      fill: `var(--color-${cat})`,
    }));
  }, [data]);

  const { data: categoryList = [] } = useCategories();

  const chartConfig = React.useMemo(() => {
    const config: ChartConfig = {};
    categories.forEach((cat, index) => {
      // Try to find a readable name from the category list
      const categoryInfo = categoryList.find(
        (c: Category) =>
          c.name.toLowerCase().replace(/ /g, "-") === cat || c.name === cat,
      );

      config[cat] = {
        label: categoryInfo?.name || cat,
        color: `var(--chart-${(index % 5) + 1})`,
      };
    });
    return config;
  }, [categories, categoryList]);

  const getActiveLabel = () => {
    if (!dateRange || !dateRange.from) return "Zeitraum auswählen";
    if (!dateRange.to)
      return format(dateRange.from, "dd.MM.yyyy", { locale: de });

    const now = new Date();
    const diff = differenceInDays(dateRange.to, dateRange.from);
    const isToToday = isSameDay(dateRange.to, now);

    if (isToToday) {
      const option = DAY_OPTIONS.find((opt) => opt.value === diff);
      if (option) return option.label;
    }

    return `${format(dateRange.from, "dd.MM.yy", { locale: de })} - ${format(
      dateRange.to,
      "dd.MM.yy",
      { locale: de },
    )}`;
  };

  return (
    <Card className="shadow-lg">
      <CardHeader className="flex gap-4 space-y-0 border-b flex-col">
        <div className="grid flex-1 gap-1">
          <CardTitle>Ausgaben nach Kategorie</CardTitle>
        </div>

        <div className="flex w-full items-center gap-4 justify-between">
          <Tabs
            value={groupBy}
            onValueChange={(v) => v && setGroupBy(v as any)}
            className="h-9"
          >
            <TabsList className="bg-muted p-1">
              <TabsTrigger value="day" className="px-3 text-xs">
                Tag
              </TabsTrigger>
              <TabsTrigger value="week" className="px-3 text-xs">
                Woche
              </TabsTrigger>
              <TabsTrigger value="month" className="px-3 text-xs">
                Monat
              </TabsTrigger>
            </TabsList>
          </Tabs>

          <Tabs
            value={view}
            onValueChange={(v) => v && setView(v)}
            className="h-9"
          >
            <TabsList className="bg-muted p-1">
              <Tooltip>
                <TooltipTrigger
                  render={
                    <TabsTrigger value="area" className="px-3">
                      <HugeiconsIcon icon={Chart02Icon} className="h-4 w-4" />
                    </TabsTrigger>
                  }
                />
                <TooltipContent>Flächendiagramm</TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger
                  render={
                    <TabsTrigger value="bar" className="px-3">
                      <HugeiconsIcon icon={Chart01Icon} className="h-4 w-4" />
                    </TabsTrigger>
                  }
                />
                <TooltipContent>Balkendiagramm</TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger
                  render={
                    <TabsTrigger value="pie" className="px-3">
                      <HugeiconsIcon icon={PieChartIcon} className="h-4 w-4" />
                    </TabsTrigger>
                  }
                />
                <TooltipContent>Kreisdiagramm</TooltipContent>
              </Tooltip>
            </TabsList>
          </Tabs>

          <Popover open={daysOpen} onOpenChange={setDaysOpen}>
            <PopoverTrigger
              render={
                <Button
                  variant="outline"
                  className="w-auto min-w-[200px] justify-between px-3 h-9"
                >
                  <div className="flex items-center gap-2">
                    <HugeiconsIcon icon={Calendar02Icon} className="h-4 w-4" />
                    {getActiveLabel()}
                  </div>
                  <HugeiconsIcon
                    icon={UnfoldMoreIcon}
                    className="opacity-50 ml-2"
                  />
                </Button>
              }
            />
            <PopoverContent className="w-auto p-0" align="end">
              <div className="flex flex-col sm:flex-row divide-y sm:divide-y-0 sm:divide-x">
                <div className="p-2 flex flex-col gap-1 min-w-[160px]">
                  <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground">
                    Presets
                  </div>
                  {DAY_OPTIONS.map((option) => {
                    const isActive =
                      dateRange?.from &&
                      dateRange?.to &&
                      isSameDay(dateRange.to, new Date()) &&
                      differenceInDays(dateRange.to, dateRange.from) ===
                        option.value;

                    return (
                      <Button
                        key={option.value}
                        variant="ghost"
                        size="sm"
                        className={cn(
                          "justify-start font-normal h-8",
                          isActive && "bg-muted",
                        )}
                        onClick={() => {
                          setDateRange({
                            from: subDays(new Date(), option.value),
                            to: new Date(),
                          });
                          setDaysOpen(false);
                        }}
                      >
                        {isActive && (
                          <HugeiconsIcon
                            icon={Tick02Icon}
                            className="mr-2 h-3.5 w-3.5"
                          />
                        )}
                        {!isActive && <div className="w-5" />}
                        {option.label}
                      </Button>
                    );
                  })}
                </div>
                <div className="p-0">
                  <Calendar
                    initialFocus
                    mode="range"
                    defaultMonth={dateRange?.from}
                    selected={dateRange}
                    onSelect={(range, selectedDay) => {
                      if (dateRange?.from && dateRange?.to) {
                        setDateRange({ from: selectedDay, to: undefined });
                      } else {
                        setDateRange(range);
                      }
                    }}
                    numberOfMonths={1}
                    locale={de}
                  />
                </div>
              </div>
            </PopoverContent>
          </Popover>
        </div>
      </CardHeader>
      <CardContent className="px-2 pt-4 sm:px-6 sm:pt-6">
        {loading ? (
          <div className="space-y-4">
            <div className="flex items-end justify-between h-[250px] w-full gap-2">
              <Skeleton className="w-full h-[60%]" />
              <Skeleton className="w-full h-[80%]" />
              <Skeleton className="w-full h-[40%]" />
              <Skeleton className="w-full h-[90%]" />
              <Skeleton className="w-full h-[50%]" />
              <Skeleton className="w-full h-[70%]" />
              <Skeleton className="w-full h-[30%]" />
            </div>
            <div className="flex justify-center gap-4">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-4 w-20" />
            </div>
          </div>
        ) : chartData.length === 0 ? (
          <div className="h-[250px] w-full flex items-center justify-center text-muted-foreground">
            Keine Daten im gewählten Zeitraum
          </div>
        ) : (
          <ChartContainer
            config={chartConfig}
            className="aspect-auto h-[350px] w-full" // Etwas mehr Höhe für bessere Wirkung
          >
            {view === "area" ? (
              <AreaChart
                data={chartData}
                margin={{ left: 12, right: 12, top: 10 }}
              >
                <defs>
                  {/* Wir generieren dynamisch Gradients für jede gefundene Kategorie */}
                  {categories.map((cat) => (
                    <linearGradient
                      key={`gradient-${cat}`}
                      id={`fill-${cat}`}
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="5%"
                        stopColor={`var(--color-${cat})`}
                        stopOpacity={0.4}
                      />
                      <stop
                        offset="95%"
                        stopColor={`var(--color-${cat})`}
                        stopOpacity={0.05}
                      />
                    </linearGradient>
                  ))}
                </defs>
                <CartesianGrid
                  vertical={false}
                  strokeDasharray="3 3"
                  opacity={0.4}
                />
                <XAxis
                  dataKey="date"
                  tickLine={false}
                  axisLine={false}
                  tickMargin={12}
                  minTickGap={32}
                  tickFormatter={(value) => {
                    const date = new Date(value);
                    if (groupBy === "month")
                      return format(date, "MMM yyyy", { locale: de });
                    if (groupBy === "week") return `KW ${format(date, "w")}`;
                    return format(date, "d. MMM", { locale: de });
                  }}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  tickMargin={12}
                  tickFormatter={(value) => `€${value.toLocaleString("de-DE")}`}
                  domain={[0, "auto"]}
                  allowDataOverflow={false}
                />
                <ChartTooltip
                  cursor={{ stroke: "var(--border)", strokeWidth: 1 }}
                  content={
                    <ChartTooltipContent
                      labelFormatter={(value) =>
                        format(new Date(value), "dd. MMMM yyyy", { locale: de })
                      }
                      indicator="line"
                      formatter={(value, name) => (
                        <div className="flex flex-1 justify-between gap-4 items-center min-w-[150px]">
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
                {categories.map((cat, index) => (
                  <Area
                    key={cat}
                    dataKey={cat}
                    type="monotone" // Stabilere Kurve als "natural", verhindert Dipping unter 0
                    fill={`url(#fill-${cat})`} // Nutzt den neuen dynamischen Gradient
                    stroke={`var(--color-${cat})`}
                    strokeWidth={2.5} // Etwas dickerer Stroke für mehr Kontur
                    stackId="a"
                    connectNulls
                    animationDuration={1500}
                    baseLine={0}
                  />
                ))}
                <ChartLegend content={<ChartLegendContent />} />
              </AreaChart>
            ) : view === "bar" ? (
              <BarChart accessibilityLayer data={chartData}>
                <CartesianGrid vertical={false} />
                <XAxis
                  dataKey="date"
                  tickLine={false}
                  axisLine={false}
                  tickMargin={8}
                  minTickGap={32}
                  tickFormatter={(value) => {
                    const date = new Date(value);
                    if (groupBy === "month")
                      return format(date, "MMM yyyy", { locale: de });
                    if (groupBy === "week") return `KW ${format(date, "w")}`;
                    return format(date, "d. MMM", { locale: de });
                  }}
                />
                <ChartTooltip
                  cursor={false}
                  content={
                    <ChartTooltipContent
                      labelFormatter={(value) => {
                        const date = new Date(value);
                        if (groupBy === "month")
                          return format(date, "MMMM yyyy", { locale: de });
                        if (groupBy === "week")
                          return `Woche vom ${format(date, "P", {
                            locale: de,
                          })}`;
                        return format(date, "PPP", { locale: de });
                      }}
                      indicator="dot"
                      formatter={(value, name) => (
                        <div className="flex flex-1 justify-between gap-4 items-center min-w-[150px]">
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
                {categories.map((cat, index) => (
                  <Bar
                    key={cat}
                    dataKey={cat}
                    stackId="a"
                    fill={`var(--color-${cat})`}
                    radius={
                      index === categories.length - 1
                        ? [4, 4, 0, 0]
                        : [0, 0, 0, 0]
                    }
                  />
                ))}
                <ChartLegend content={<ChartLegendContent />} />
              </BarChart>
            ) : (
              <PieChart>
                <ChartTooltip
                  cursor={false}
                  content={
                    <ChartTooltipContent
                      hideLabel
                      formatter={(value, name) => (
                        <div className="flex flex-1 justify-between gap-4 items-center min-w-[150px]">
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
                  outerRadius={80}
                  strokeWidth={5}
                />
                <ChartLegend content={<ChartLegendContent />} />
              </PieChart>
            )}
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  );
}
