"use client";

import { useMemo } from "react";
import { useLargestExpense } from "@/hooks/use-expenses";
import { subDays, format } from "date-fns";
import { cn } from "@/lib/utils";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Coins01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { SummaryValue } from "./summary-value";
import { Skeleton } from "@/components/ui/skeleton";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export function LargestExpenseCard() {
  const dateRange = useMemo(
    () => ({
      start: format(subDays(new Date(), 30), "yyyy-MM-dd"),
      end: format(new Date(), "yyyy-MM-dd"),
    }),
    []
  );

  const { data, isLoading: loading } = useLargestExpense(
    dateRange.start,
    dateRange.end
  );

  const expense = data?.expense;

  return (
    <Card className="shadow-md">
      <CardHeader>
        <CardTitle className="text-muted-foreground text-xs">
          Größte Ausgabe (30 Tage)
        </CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <Skeleton className="h-8 w-24" />
        ) : expense ? (
          <div className="flex flex-col">
            <div className="text-2xl">
              <SummaryValue value={expense.amount} type="expense" />
            </div>
            <p
              className="text-sm text-muted-foreground truncate"
              title={expense.description}
            >
              für {expense.description || "Keine Beschreibung"}
            </p>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground italic">Keine Daten</p>
        )}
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
