"use client";

import { useBudgets } from "@/hooks/use-budgets";
import { CreateBudgetDialog } from "@/components/budgets/create-budget-dialog";
import { BudgetCard } from "@/components/budgets/budget-card";
import { SetHeaderTitle } from "@/components/app/header-context";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircleIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

export default function BudgetsPage() {
  // Die Budget-Logik wird in den Hooks gelöst
  const { budgets, isLoading, deleteBudget, isDeleting } = useBudgets();

  const handleDelete = async (id: number) => {
    try {
      await deleteBudget(id);
      toast.success("Budget gelöscht");
    } catch (e) {
      toast.error("Fehler beim Löschen");
    }
  };

  if (isLoading) {
    return (
      <div className="p-8 space-y-4">
        <Skeleton className="h-10 w-[200px]" />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <Skeleton className="h-[150px]" />
          <Skeleton className="h-[150px]" />
          <Skeleton className="h-[150px]" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-20">
      <SetHeaderTitle title="Budgets" action={<CreateBudgetDialog />} />

      {budgets.length === 0 ? (
        <Alert>
          <HugeiconsIcon icon={AlertCircleIcon} className="h-4 w-4" />
          <AlertTitle>Keine Budgets</AlertTitle>
          <AlertDescription>
            Du hast noch keine Budgets erstellt. Erstelle eins, um deine
            Ausgaben im Blick zu behalten.
          </AlertDescription>
        </Alert>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {budgets.map((budget) => (
            <BudgetCard
              key={budget.id}
              budget={budget}
              onDelete={handleDelete}
              isDeleting={isDeleting}
            />
          ))}
        </div>
      )}
    </div>
  );
}
