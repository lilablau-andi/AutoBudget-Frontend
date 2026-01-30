import { Category } from "@/lib/types";

const API_BASE_URL = "http://localhost:8000/api/v1";

export type Budget = {
  id: number;
  category: Category;
  amount: number;
  period: string;
  spent: number;
  remaining: number;
  percentage: number;
};

// Lädt alle definierten Budgetziele vom Backend für die Anzeige herunter.
export async function getBudgets(token: string): Promise<Budget[]> {
  const res = await fetch(`${API_BASE_URL}/budgets`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) {
    throw new Error("Failed to fetch budgets");
  }

  return res.json();
}

// Übermittelt ein neues Budgetziel an den Server zur dauerhaften Speicherung.
export async function createBudget(
  token: string,
  data: { category_id: number; amount: number; period: "monthly" }
): Promise<Budget> {
  const res = await fetch(`${API_BASE_URL}/budgets`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });

  if (!res.ok) {
    throw new Error("Failed to create budget");
  }

  return res.json();
}

// Entfernt ein spezifisches Budgetziel über eine API-Anfrage vom Server.
export async function deleteBudget(token: string, id: number) {
  const res = await fetch(`${API_BASE_URL}/budgets/${id}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) {
    throw new Error("Failed to delete budget");
  }
}
