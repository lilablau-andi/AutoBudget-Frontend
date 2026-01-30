"use client";

import { useSummaryAnalytics } from "@/hooks/use-expenses";
import { useMemo } from "react";
import { subDays, format } from "date-fns";
import { cn } from "@/lib/utils";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { HugeiconsIcon } from "@hugeicons/react";
import { Coins01Icon } from "@hugeicons/core-free-icons";
import { SummaryValue } from "./summary-value";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export function DashboardSummaryCard() {
  const dateRange = useMemo(
    () => ({
      start: format(subDays(new Date(), 30), "yyyy-MM-dd"),
      end: format(new Date(), "yyyy-MM-dd"),
    }),
    []
  );

  const { data: summary, isLoading: loading } = useSummaryAnalytics(
    dateRange.start,
    dateRange.end
  );

  return (
    <Card className="shadow-md">
      <CardHeader>
        <CardTitle className="text-muted-foreground text-xs">
          30 Tages Bilanz
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-2xl">
          <SummaryValue
            value={summary?.net_balance}
            loading={loading}
            type="all"
          />
        </div>
      </CardContent>
      <CardFooter className="mt-auto">
        <Link
          href="/app/transaktionen/all"
          className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
        >
          <HugeiconsIcon icon={Coins01Icon} className="mr-2 h-4 w-4" />
          Alle Transaktionen
        </Link>
      </CardFooter>
    </Card>
  );
}
