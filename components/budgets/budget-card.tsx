"use client";

import { Budget } from "@/utils/api/budgets";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { HugeiconsIcon } from "@hugeicons/react";
import { Delete02Icon } from "@hugeicons/core-free-icons";
import { formatCurrency } from "@/lib/utils";

interface BudgetCardProps {
  budget: Budget;
  onDelete: (id: number) => void;
  isDeleting: boolean;
}

export function BudgetCard({ budget, onDelete, isDeleting }: BudgetCardProps) {
  // Determine color based on percentage
  let progressColor = "bg-primary";
  if (budget.percentage >= 100) {
    progressColor = "bg-red-500";
  } else if (budget.percentage >= 80) {
    progressColor = "bg-yellow-500";
  } else {
    progressColor = "bg-green-500";
  }

  // Progress component usually takes a class for the indicator, but check shadcn implementation
  // Standard shadcn Progress uses a div for indicator. We might need custom styling or pass className.
  // Actually, shadcn/ui Progress component usually just takes 'value'.
  // Customizing bar color often requires 'indicatorClassName' if exposed or inline styles.
  // Let's assume standard behavior first, maybe add class to the Progress wrapper if needed.

  // Simple "status" text
  const statusText =
    budget.remaining < 0
      ? `Überzogen um ${formatCurrency(Math.abs(budget.remaining))}`
      : `${formatCurrency(budget.remaining)} übrig`;

  return (
    <Card className="overflow-hidden">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">
          {budget.category.name}
        </CardTitle>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-muted-foreground hover:text-destructive"
          onClick={() => onDelete(budget.id)}
          disabled={isDeleting}
        >
          <HugeiconsIcon icon={Delete02Icon} className="h-4 w-4" />
        </Button>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">
          {formatCurrency(budget.spent)}
          <span className="text-muted-foreground text-sm font-normal ml-1">
            / {formatCurrency(budget.amount)}
          </span>
        </div>
        <p className="text-xs text-muted-foreground mb-4">{statusText}</p>
        <Progress
          value={Math.min(budget.percentage, 100)}
          className="h-2"
          // If we want to color the indicator, we need to inspect how Progress is implemented in this project.
          // Usually we can style the child. For now, let's rely on default primary color
          // OR we can pass a class calculated above if the component supports it.
          // Let's assume default for now to be safe.
        />
      </CardContent>
    </Card>
  );
}
