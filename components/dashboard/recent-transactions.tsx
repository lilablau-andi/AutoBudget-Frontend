"use client";

import { useExpenses } from "@/hooks/use-expenses";
import { format } from "date-fns";
import { de } from "date-fns/locale";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { SummaryValue } from "@/components/analytics/summary-value";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function RecentTransactions() {
  const { data, isLoading: loading } = useExpenses(
    undefined,
    undefined,
    undefined,
    undefined,
    1,
    5,
    false,
    "expense_date",
    "desc",
  );

  const transactions = data?.items || [];

  return (
    <Card className="col-span-4 lg:col-span-2">
      <CardHeader className="flex flex-row items-center justify-between">
        <div className="grid gap-1">
          <CardTitle>Letzte Aktivitäten</CardTitle>
          <CardDescription>Deine neuesten 5 Transaktionen</CardDescription>
        </div>
        <Link
          href="/app/transaktionen/all"
          className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1 transition-colors"
        >
          Alle ansehen <ArrowRight className="h-3 w-3" />
        </Link>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="flex items-center justify-between">
                <div className="space-y-1">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-3 w-20" />
                </div>
                <Skeleton className="h-4 w-16" />
              </div>
            ))}
          </div>
        ) : transactions.length === 0 ? (
          <div className="text-sm text-muted-foreground italic text-center py-4">
            Keine Transaktionen gefunden
          </div>
        ) : (
          <div className="space-y-4">
            {transactions.map((transaction) => (
              <div
                key={transaction.id}
                className="flex items-center justify-between group"
              >
                <div className="space-y-1">
                  <p className="text-sm font-medium leading-none truncate max-w-[150px] sm:max-w-[200px]">
                    {transaction.description || "Keine Beschreibung"}
                  </p>
                  <div className="flex items-center gap-2">
                    <p className="text-xs text-muted-foreground">
                      {format(new Date(transaction.expense_date), "dd. MMM", {
                        locale: de,
                      })}
                    </p>
                    {transaction.category && (
                      <Badge
                        variant="secondary"
                        className="text-[10px] h-4 px-1 leading-none py-0"
                      >
                        {transaction.category.name}
                      </Badge>
                    )}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm">
                    <SummaryValue
                      value={transaction.amount}
                      type={transaction.type as "expense" | "income" | "all"}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
