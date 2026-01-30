import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getCategories, deleteCategory } from "@/utils/api/categories";
import { useAuthToken } from "./use-auth-token";

// Ruft alle verfügbaren Kategorien ab, um diese in Formularen oder Listen anzuzeigen.
export function useCategories() {
  const { token } = useAuthToken();

  return useQuery({
    queryKey: ["categories"],
    queryFn: () => {
      if (!token) throw new Error("Not authenticated");
      return getCategories(token);
    },
    enabled: !!token,
  });
}

// Bietet Methoden zum Löschen von Kategorien an, um die Struktur der Ausgaben anzupassen.
export function useCategoryMutations() {
  const { token } = useAuthToken();
  const queryClient = useQueryClient();

  const deleteMutation = useMutation({
    mutationFn: (id: number) => {
      if (!token) throw new Error("Not authenticated");
      return deleteCategory(token, id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["categories"] });
    },
  });

  return {
    deleteCategory: deleteMutation.mutateAsync,
    isDeleting: deleteMutation.isPending,
  };
}
