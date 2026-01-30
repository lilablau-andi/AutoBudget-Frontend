"use client";

import { useQuery } from "@tanstack/react-query";
import { getBudgets } from "@/utils/api/budgets";
import { useAuthToken } from "@/hooks/use-auth-token";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { Button } from "../ui/button";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { HugeiconsIcon } from "@hugeicons/react";
import { AlertDiamondIcon } from "@hugeicons/core-free-icons";

export function BudgetOverview() {
  const { token } = useAuthToken();
  const { data: budgets = [], isLoading: loading } = useQuery({
    queryKey: ["budgets"],
    queryFn: () => {
      if (!token) throw new Error("Not authenticated");
      return getBudgets(token);
    },
    enabled: !!token,
  });

  const sortedBudgets = [...budgets]
    .sort((a, b) => b.percentage - a.percentage)
    .slice(0, 3);

  return (
    <Card className="col-span-4 lg:col-span-2">
      <CardHeader>
        <CardTitle>Budget Übersicht</CardTitle>
        <CardDescription>Deine kritischsten Budgets im Blick</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {loading ? (
          <div className="space-y-4">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
          </div>
        ) : sortedBudgets.length === 0 ? (
          <div className="text-sm text-muted-foreground italic text-center py-4">
            Keine Budgets erstellt
          </div>
        ) : (
          sortedBudgets.map((budget) => (
            <div key={budget.id} className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-xs uppercase text-muted-foreground">
                  {budget.category.name}
                </span>
                <span className="font-bold">
                  {budget.spent.toLocaleString("de-DE", {
                    style: "currency",
                    currency: "EUR",
                  })}{" "}
                  /{" "}
                  {budget.amount.toLocaleString("de-DE", {
                    style: "currency",
                    currency: "EUR",
                  })}
                </span>
              </div>
              <Progress
                value={Math.min(budget.percentage, 100)}
                className={cn(
                  "h-2",
                  budget.percentage > 90
                    ? "bg-red-100 [&>div]:bg-red-600"
                    : budget.percentage > 70
                      ? "bg-orange-100 [&>div]:bg-orange-500"
                      : "bg-muted",
                )}
              />
              <div className="flex justify-end">
                <span
                  className={cn(
                    "text-[10px] font-bold uppercase",
                    budget.percentage > 100
                      ? "text-red-600"
                      : "text-muted-foreground",
                  )}
                >
                  {budget.percentage.toFixed(0)}% verbraucht
                </span>
              </div>
            </div>
          ))
        )}
      </CardContent>
      <CardFooter className="mt-auto">
        <Link
          href="/app/budgets"
          className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
        >
          <HugeiconsIcon icon={AlertDiamondIcon} className="mr-2 h-4 w-4" />
          Deine Budgets
        </Link>
      </CardFooter>
    </Card>
  );
}
