"use client";

import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

interface SummaryValueProps {
  value?: number;
  type?: "expense" | "income" | "all";
  loading?: boolean;
}

export function SummaryValue({
  value,
  type = "all",
  loading,
}: SummaryValueProps) {
  if (loading || value === undefined) {
    return <Skeleton className="h-4 w-20" />;
  }

  let colorClass = "";
  if (type === "income") {
    if (value > 0) colorClass = "text-green-600";
  } else if (type === "expense") {
    if (value > 0) colorClass = "text-red-600";
  } else {
    // All transactions (net balance)
    if (value > 0) colorClass = "text-green-600";
    else if (value < 0) colorClass = "text-red-600";
  }

  return (
    <span className={cn("font-bold", colorClass)}>
      {new Intl.NumberFormat("de-DE", {
        style: "currency",
        currency: "EUR",
      }).format(value)}
    </span>
  );
}
