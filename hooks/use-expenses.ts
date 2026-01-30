"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getExpenses,
  patchExpense,
  deleteExpense,
  bulkUpdateExpenses,
  bulkDeleteExpenses,
  uploadImport,
  commitImport,
  autoCategorizeDrafts,
} from "@/utils/api/expenses";
import { getSummaryAnalytics, getLargestExpense } from "@/utils/api/analytics";

// Identifiziert die höchste Ausgabe in einem Zeitraum, um Kostentreiber schnell ersichtlich zu machen.
export function useLargestExpense(startDate: string, endDate: string, categoryId?: number) {
  const { token } = useAuthToken();

  return useQuery({
    queryKey: ["largest-expense", { startDate, endDate, categoryId }],
    queryFn: () => {
      if (!token) throw new Error("Not authenticated");
      return getLargestExpense(token, startDate, endDate, categoryId);
    },
    enabled: !!token,
  });
}
import { useAuthToken } from "./use-auth-token";
import { Expense } from "@/lib/types";

// Lädt eine Liste von Transaktionen mit Filtern und Paginierung für die Hauptübersicht.
export function useExpenses(
  startDate?: string,
  endDate?: string,
  categoryIds?: number[],
  type?: "expense" | "income",
  page: number = 1,
  pageSize: number = 50,
  isDraft: boolean = false,
  sortBy?: string,
  sortOrder?: "asc" | "desc"
) {
  const { token } = useAuthToken();

  return useQuery({
    queryKey: ["expenses", { startDate, endDate, categoryIds, type, page, pageSize, isDraft, sortBy, sortOrder }],
    queryFn: () => {
      if (!token) throw new Error("Not authenticated");
      return getExpenses(token, startDate, endDate, categoryIds, type, page, pageSize, isDraft, sortBy, sortOrder);
    },
    enabled: !!token,
  });
}

// Liefert eine Übersicht der Gesamteinnahmen und -ausgaben für das Dashboard.
export function useSummaryAnalytics(startDate: string, endDate: string) {
  const { token } = useAuthToken();

  return useQuery({
    queryKey: ["summary-analytics", { startDate, endDate }],
    queryFn: () => {
      if (!token) throw new Error("Not authenticated");
      return getSummaryAnalytics(token, startDate, endDate);
    },
    enabled: !!token,
  });
}

// Bietet Werkzeuge zum Bearbeiten, Löschen und Importieren von Transaktionen für die Datenpflege.
export function useExpenseMutations() {
  const { token } = useAuthToken();
  const queryClient = useQueryClient();

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<Expense> }) => {
      if (!token) throw new Error("Not authenticated");
      return patchExpense(token, id, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["expenses"] });
      queryClient.invalidateQueries({ queryKey: ["summary-analytics"] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => {
      if (!token) throw new Error("Not authenticated");
      return deleteExpense(token, id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["expenses"] });
      queryClient.invalidateQueries({ queryKey: ["summary-analytics"] });
    },
  });

  const bulkUpdateMutation = useMutation({
    mutationFn: async ({
      ids,
      data,
    }: {
      ids: number[];
      data: Partial<Expense>;
    }) => {
      if (!token) throw new Error("Not authenticated");
      return bulkUpdateExpenses(token, ids, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["expenses"] });
      queryClient.invalidateQueries({ queryKey: ["summary-analytics"] });
    },
  });

  const bulkDeleteMutation = useMutation({
    mutationFn: async (ids: number[]) => {
      if (!token) throw new Error("Not authenticated");
      return bulkDeleteExpenses(token, ids);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["expenses"] });
      queryClient.invalidateQueries({ queryKey: ["summary-analytics"] });
    },
  });
  
  const uploadImportMutation = useMutation({
    mutationFn: async (file: File) => {
      if (!token) throw new Error("Not authenticated");
      return uploadImport(token, file);
    },
    onSuccess: () => {
       // Typically redirects after this, so query invalidation might not matter immediately, 
       // but strictly speaking we created drafts.
       queryClient.invalidateQueries({ queryKey: ["expenses", { isDraft: true }] });
    }
  });

  const commitImportMutation = useMutation({
    mutationFn: async (ids: number[]) => {
      if (!token) throw new Error("Not authenticated");
      return commitImport(token, ids);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["expenses"] });
      queryClient.invalidateQueries({ queryKey: ["summary-analytics"] });
    }
  });

  const autoCategorizeMutation = useMutation({
    mutationFn: async () => {
      if (!token) throw new Error("Not authenticated");
      return autoCategorizeDrafts(token);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["expenses", { isDraft: true }] });
    }
  });

  return {
    updateExpense: updateMutation.mutateAsync,
    isUpdating: updateMutation.isPending,
    deleteExpense: deleteMutation.mutateAsync,
    isDeleting: deleteMutation.isPending,
    bulkUpdateExpenses: bulkUpdateMutation.mutateAsync,
    isBulkUpdating: bulkUpdateMutation.isPending,
    bulkDeleteExpenses: bulkDeleteMutation.mutateAsync,
    isBulkDeleting: bulkDeleteMutation.isPending,
    
    uploadImport: uploadImportMutation.mutateAsync,
    isUploadingImport: uploadImportMutation.isPending,
    commitImport: commitImportMutation.mutateAsync,
    isCommittingImport: commitImportMutation.isPending,
    autoCategorizeDrafts: autoCategorizeMutation.mutateAsync,
    isAutoCategorizing: autoCategorizeMutation.isPending
  };
}
