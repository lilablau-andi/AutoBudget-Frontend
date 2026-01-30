"use client";

import { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ImportedTransaction, Category } from "@/lib/types";
import { SetHeaderTitle } from "@/components/app/header-context";
import { Button } from "@/components/ui/button";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  FloppyDiskIcon,
  AlertCircleIcon,
  MagicWandIcon,
} from "@hugeicons/core-free-icons";
import {
  ImportPreviewTable,
  ImportRow,
} from "@/components/expenses/import-preview-table";

import { useCategories } from "@/hooks/use-categories";
import { useExpenses, useExpenseMutations } from "@/hooks/use-expenses";

export default function ImportPreviewPage() {
  const router = useRouter();

  // 1. Fetch Drafts; Nur Entwürfe werden geladen
  const { data: response, isLoading: draftsLoading } = useExpenses(
    undefined,
    undefined,
    undefined,
    undefined,
    1,
    1000,
    true, // Wir laden bis zu 1000 Entwürfe. Mehr wäre unrealistisch
  );

  const drafts = response?.items || [];
  const { data: categories = [] } = useCategories();

  const {
    updateExpense,
    deleteExpense,
    bulkUpdateExpenses,
    bulkDeleteExpenses,
    commitImport,
    autoCategorizeDrafts,
    isCommittingImport,
    isAutoCategorizing,
    isUpdating,
  } = useExpenseMutations();

  const tableData: ImportRow[] = useMemo(() => {
    return drafts.map((d) => ({
      ...d,
      _id: d.id.toString(),
      type: d.type as "expense" | "income",
      expense_date: d.expense_date.toString(),
      category_id: d.category_id || null,
      description: d.description || "",
    }));
  }, [drafts]);

  // 3. Handlers
  const handleUpdates = async (
    id: string,
    field: keyof ImportedTransaction,
    value: any,
  ) => {
    try {
      await updateExpense({ id: parseInt(id), data: { [field]: value } });
    } catch (e) {
      toast.error("Fehler beim Aktualisieren");
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteExpense(parseInt(id));
      toast.success("Eintrag gelöscht");
    } catch (e) {
      toast.error("Fehler beim Löschen");
    }
  };

  const handleBulkDelete = async (ids: string[]) => {
    const numIds = ids.map((id) => parseInt(id));
    if (numIds.length === 0) return;
    try {
      await bulkDeleteExpenses(numIds);
      toast.success(`${ids.length} Einträge gelöscht`);
    } catch (e) {
      toast.error("Fehler beim Massenlöschen");
    }
  };

  const handleBulkUpdate = async (
    ids: string[],
    field: keyof ImportedTransaction,
    value: any,
  ) => {
    const numIds = ids.map((id) => parseInt(id));
    if (numIds.length === 0) return;
    try {
      await bulkUpdateExpenses({ ids: numIds, data: { [field]: value } });
      toast.success(`${ids.length} Einträge aktualisiert`);
    } catch (e) {
      toast.error("Fehler bei Massenaktualisierung");
    }
  };

  const handleSuggestCategories = async () => {
    try {
      await toast.promise(autoCategorizeDrafts(), {
        loading: "Kategorien werden analysiert...",
        success: "Kategorien erfolgreich zugewiesen",
        error: "Fehler bei der Auto-Kategorisierung",
      });
    } catch (e) {
      console.error(e);
    }
  };

  const handleSave = async () => {
    if (drafts.length === 0) return;
    try {
      const allIds = drafts.map((d) => d.id);
      await commitImport(allIds);
      toast.success(`${allIds.length} Transaktionen gespeichert`);
      router.push("/app/transaktionen/all");
    } catch (e) {
      console.error(e);
      toast.error("Fehler beim Speichern");
    }
  };

  if (draftsLoading) {
    return <div className="p-8">Lade Entwürfe...</div>;
  }

  return (
    <div className="space-y-6 pb-20">
      <SetHeaderTitle
        title="Import Vorschau"
        action={
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={handleSuggestCategories}
              disabled={isAutoCategorizing || drafts.length === 0}
            >
              {isAutoCategorizing ? "Analysiere..." : "Kategorien vorschlagen"}
              <HugeiconsIcon
                icon={MagicWandIcon}
                className="ml-2 h-4 w-4 text-primary"
              />
            </Button>
            <Button
              onClick={handleSave}
              disabled={isCommittingImport || drafts.length === 0}
            >
              {isCommittingImport ? "Speichert..." : "Import Speichern"}
              <HugeiconsIcon icon={FloppyDiskIcon} className="ml-2 h-4 w-4" />
            </Button>
          </div>
        }
      />

      <div className="rounded-md">
        <ImportPreviewTable
          data={tableData}
          categories={categories}
          onUpdate={handleUpdates}
          onDelete={handleDelete}
          onBulkDelete={handleBulkDelete}
          onBulkUpdate={handleBulkUpdate}
        />
      </div>
    </div>
  );
}
