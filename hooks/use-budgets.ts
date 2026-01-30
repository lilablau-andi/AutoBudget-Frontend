import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuthToken } from "./use-auth-token";
import { getBudgets, createBudget, deleteBudget, Budget } from "@/utils/api/budgets";

// Stellt Funktionen zum Abrufen, Erstellen und Löschen von Budgets bereit, um finanzielle Ziele zu verwalten.
export function useBudgets() {
  const { token } = useAuthToken();
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["budgets"],
    queryFn: () => {
      if (!token) throw new Error("Not authenticated");
      return getBudgets(token);
    },
    enabled: !!token,
  });

  const createMutation = useMutation({
    mutationFn: (data: { category_id: number; amount: number; period: "monthly" }) => {
      if (!token) throw new Error("Not authenticated");
      return createBudget(token, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["budgets"] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => {
      if (!token) throw new Error("Not authenticated");
      return deleteBudget(token, id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["budgets"] });
    },
  });

  return {
    budgets: query.data || [],
    isLoading: query.isLoading,
    createBudget: createMutation.mutateAsync,
    isCreating: createMutation.isPending,
    deleteBudget: deleteMutation.mutateAsync,
    isDeleting: deleteMutation.isPending,
  };
}
