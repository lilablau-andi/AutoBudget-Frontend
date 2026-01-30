import { useQuery, useMutation } from "@tanstack/react-query";
import { getCategoryAnalytics, suggestCategories } from "@/utils/api/analytics";
import { useAuthToken } from "./use-auth-token";

// Berechnet die Summen der Ausgaben pro Kategorie für einen Zeitraum zur grafischen Darstellung.
export function useCategoryAnalytics(
  startDate: string,
  endDate: string,
  groupBy: 'day' | 'week' | 'month' = 'day',
  categoryIds?: number[],
  type?: 'expense' | 'income'
) {
  const { token } = useAuthToken();

  return useQuery({
    queryKey: ["category-analytics", { startDate, endDate, groupBy, categoryIds, type }],
    queryFn: () => {
      if (!token) throw new Error("Not authenticated");
      return getCategoryAnalytics(token, startDate, endDate, groupBy, categoryIds, type);
    },
    enabled: !!token,
  });
}

// Ermittelt Vorschläge für Kategorien basierend auf Beschreibungen, um die Zuordnung zu vereinfachen.
export function useCategorySuggestions(
  requestData: { description: string; type: "expense" | "income" }[]
) {
  const { token } = useAuthToken();

  return useQuery({
    queryKey: ["category-suggestions", { requestData }],
    queryFn: () => {
      if (!token) throw new Error("Not authenticated");
      return suggestCategories(token, requestData);
    },
    enabled: !!token && requestData.length > 0,
    staleTime: 1000 * 60 * 30, // 30 minutes
  });
}

// Führt eine Abfrage für Kategorievorschläge aus, um Ausgaben automatisiert zu sortieren.
export function useSuggestCategoryMutation() {
  const { token } = useAuthToken();

  return useMutation({
    mutationFn: (requestData: { description: string; type: "expense" | "income" }[]) => {
      if (!token) throw new Error("Not authenticated");
      return suggestCategories(token, requestData);
    },
  });
}
