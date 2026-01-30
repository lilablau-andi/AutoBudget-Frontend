import { PaginatedResponse, Expense, ImportedTransaction, ImportPreviewResponse } from "@/lib/types";

const API_BASE_URL = "http://localhost:8000/api/v1"

// Lädt Transaktionsdaten vom Server unter Berücksichtigung von Filtern und Sortierungen.
export async function getExpenses(
  token: string,
  startDate?: string,
  endDate?: string,
  categoryIds?: number[],
  type?: "expense" | "income",
  page: number = 1,
  pageSize: number = 50,
  isDraft: boolean = false,
  sortBy?: string,
  sortOrder?: "asc" | "desc"
): Promise<PaginatedResponse<Expense>> {
  const url = new URL(`${API_BASE_URL}/expenses/`);
  url.searchParams.append("page", page.toString());
  url.searchParams.append("page_size", pageSize.toString());
  url.searchParams.append("is_draft", isDraft.toString());

  if (sortBy) {
    url.searchParams.append("sort_by", sortBy);
  }
  if (sortOrder) {
    url.searchParams.append("sort_order", sortOrder);
  }

  if (type) {
    url.searchParams.append("type", type);
  }
  
  // Only add logic for date filters if NOT isDraft or if explicitly set?
  // Backend handles "defaults" only if isDraft is false. 
  // We just pass what we have.
  if (startDate) {
    url.searchParams.append("start_date", startDate);
  }
  if (endDate) {
    url.searchParams.append("end_date", endDate);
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
    throw new Error("Failed to fetch expenses");
  }

  return res.json();
}

// ... existing create/edit/delete code ...

// Überträgt CSV-Dateien an den Server, um Transaktionen gesammelt zu importieren.
export async function uploadImport(token: string, file: File) {
  const formData = new FormData();
  formData.append('file', file);

  const res = await fetch(`${API_BASE_URL}/expenses/import/upload`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  });

  if (!res.ok) {
    throw new Error("Failed to upload import");
  }

  return res.json();
}

// Bestätigt den Import von vorbereiteten Transaktionsentwürfen zur dauerhaften Buchung.
export async function commitImport(token: string, ids: number[]) {
  const res = await fetch(`${API_BASE_URL}/expenses/import/commit`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ ids }),
  });

  if (!res.ok) {
    throw new Error("Failed to commit import");
  }

  return res.json();
}

// Löst eine automatische Kategorisierung für importierte Entwürfe auf dem Server aus.
export async function autoCategorizeDrafts(token: string) {
  const res = await fetch(`${API_BASE_URL}/expenses/drafts/auto-categorize`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({}),
  });

  if (!res.ok) {
    throw new Error("Failed to auto-categorize drafts");
  }

  return res.json();
}

// Erstellt einen neuen Datensatz für eine Einnahme oder Ausgabe im Backend.
export async function createExpense(
  token: string,
  expense: FormData | {
    amount: number
    type: "expense" | "income"
    category_id: number
    expense_date: string
    description?: string
  }
) {
  const isFormData = expense instanceof FormData;
  const res = await fetch(`${API_BASE_URL}/expenses`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      ...(isFormData ? {} : { "Content-Type": "application/json" }),
    },
    body: isFormData ? expense : JSON.stringify(expense),
  })


  if (!res.ok) {
    throw new Error("Failed to create expense")
  }

  return res.json()
}

// Aktualisiert einen vollständigen Datensatz einer Transaktion auf dem Server.
export async function editExpense(
  token: string,
  id: number,
  expense: {
    amount: number
    type: "expense" | "income"
    category_id: number
    description?: string
    expense_date: string
  }
) {
  const res = await fetch(`${API_BASE_URL}/expenses/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(expense),
  })

  if (!res.ok) {
    throw new Error("Failed to update expense")
  }

  return res.json()
}

// Entfernt eine einzelne Transaktion dauerhaft aus dem Backend-System.
export async function deleteExpense(token: string, id: number) {
  const res = await fetch(`${API_BASE_URL}/expenses/${id}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })

  if (!res.ok) {
    throw new Error("Failed to delete expense")
  }
}

// Ändert spezifische Werte einer Transaktion, ohne den gesamten Datensatz zu senden.
export async function patchExpense(
  token: string,
  id: number,
  data: FormData | Partial<Expense>
) {
  const isFormData = data instanceof FormData;
  
  const res = await fetch(`${API_BASE_URL}/expenses/${id}`, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${token}`,
      ...(isFormData ? {} : { "Content-Type": "application/json" }),
    },
    body: isFormData ? data : JSON.stringify(data),
  })

  if (!res.ok) {
    throw new Error("Failed to patch expense")
  }

  return res.json()
}

// Führt Änderungen an mehreren Transaktionen gleichzeitig über eine einzige Anfrage aus.
export async function bulkUpdateExpenses(
  token: string,
  ids: number[],
  data: Partial<Expense>
) {
  const res = await fetch(`${API_BASE_URL}/expenses/bulk`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ ids, data }),
  });

  if (!res.ok) {
    throw new Error("Failed to bulk update expenses");
  }

  return res.json();
}

// Löscht eine Auswahl von Transaktionen in einem Schritt vom Server.
export async function bulkDeleteExpenses(token: string, ids: number[]) {
  const res = await fetch(`${API_BASE_URL}/expenses/bulk`, {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ ids }),
  });

  if (!res.ok) {
    throw new Error("Failed to bulk delete expenses");
  }
}


// Speichert eine Liste von Transaktionsvorschlägen zur weiteren Verarbeitung auf dem Server.
export async function saveImportBatch(token: string, transactions: ImportedTransaction[]) {
  const res = await fetch(`${API_BASE_URL}/expenses/import/batch`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ transactions }),
  });

  if (!res.ok) {
    throw new Error("Failed to save import batch");
  }

  return res.json();
}