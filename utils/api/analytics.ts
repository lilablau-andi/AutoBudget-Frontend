import { GroupedAnalyticsData, SummaryAnalytics, LargestExpenseResponse, CategorySuggestion } from "@/lib/types";

const API_BASE_URL = "http://localhost:8000/api/v1"

// Sendet eine Anfrage an das Backend, um gruppierte Finanzdaten für Statistiken abzurufen.
export async function getCategoryAnalytics(
  token: string,
  startDate: string,
  endDate: string,
  groupBy: 'day' | 'week' | 'month' = 'day',
  categoryIds?: number[],
  type?: 'expense' | 'income'
): Promise<GroupedAnalyticsData[]> {
  const url = new URL(`${API_BASE_URL}/analytics/category-sums`);
  url.searchParams.append("start_date", startDate);
  url.searchParams.append("end_date", endDate);
  url.searchParams.append("group_by", groupBy);

  if (type) {
    url.searchParams.append("type", type);
  }

  if (categoryIds && categoryIds.length > 0) {
    categoryIds.forEach(id => {
      url.searchParams.append("category_ids", id.toString());
    });
  }

  const res = await fetch(url.toString(), {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) {
    throw new Error("Failed to fetch category analytics");
  }

  return res.json();
}

// Überträgt Beschreibungen an das Backend, um KI-gestützte Kategorievorschläge zu erhalten.
export async function suggestCategories(
  token: string,
  requestData: { description: string; type: "expense" | "income" }[]
): Promise<CategorySuggestion[]> {
  const res = await fetch(`${API_BASE_URL}/expenses/suggest-categories`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(requestData),
  });

  if (!res.ok) {
    throw new Error("Failed to suggest categories");
  }

  return res.json();
}

// Fragt die Gesamtsummen für Einnahmen und Ausgaben beim Backend ab.
export async function getSummaryAnalytics(
  token: string,
  startDate: string,
  endDate: string
): Promise<SummaryAnalytics> {
  const url = new URL(`${API_BASE_URL}/analytics/summary`);
  url.searchParams.append("start_date", startDate);
  url.searchParams.append("end_date", endDate);

  const res = await fetch(url.toString(), {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) {
    throw new Error("Failed to fetch summary analytics");
  }

  return res.json();
}

// Ermittelt die teuerste Transaktion innerhalb eines definierten Zeitrahmens über die API.
export async function getLargestExpense(
  token: string,
  startDate: string,
  endDate: string,
  categoryId?: number
): Promise<LargestExpenseResponse> {
  const url = new URL(`${API_BASE_URL}/analytics/largest-expense`);
  url.searchParams.append("start_date", startDate);
  url.searchParams.append("end_date", endDate);

  if (categoryId) {
    url.searchParams.append("category_id", categoryId.toString());
  }

  const res = await fetch(url.toString(), {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) {
    throw new Error("Failed to fetch largest expense");
  }

  return res.json();
}
