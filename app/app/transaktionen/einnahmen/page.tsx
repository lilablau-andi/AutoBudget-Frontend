"use client";

// Hier werden nur einnahmen gezeigt.

import { SetHeaderTitle } from "@/components/app/header-context";
import { ExpensesTable } from "@/components/expenses/expenses-table";
import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import { getExpenses } from "@/utils/api/expenses";
import {
  Expense,
  Category,
  PaginationMeta,
  SummaryAnalytics,
} from "@/lib/types";
import AddExpenseDialog from "@/components/expenses/add-expense-dialog";
import ImportCSVDialog from "@/components/expenses/import-csv-dialog";
import { subDays, format } from "date-fns";
import { DateRange } from "react-day-picker";
import { getCategories } from "@/utils/api/categories";
import { getSummaryAnalytics } from "@/utils/api/analytics";

export default function IncomePage() {
  const supabase = createClient();
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta | undefined>();
  const [summary, setSummary] = useState<SummaryAnalytics | undefined>();
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategoryIds, setSelectedCategoryIds] = useState<number[]>([]);
  // Hardcoded to income
  const selectedType = "income";

  const [dateRange, setDateRange] = useState<DateRange | undefined>({
    from: subDays(new Date(), 30),
    to: new Date(),
  });

  const loadExpenses = async () => {
    const { data } = await supabase.auth.getSession();
    const token = data.session?.access_token;

    if (!token) return;

    try {
      const start = dateRange?.from
        ? format(dateRange.from, "yyyy-MM-dd")
        : format(subDays(new Date(), 30), "yyyy-MM-dd");
      const end = dateRange?.to
        ? format(dateRange.to, "yyyy-MM-dd")
        : format(new Date(), "yyyy-MM-dd");

      // Fetch expenses
      const response = await getExpenses(
        token,
        start,
        end,
        selectedCategoryIds,
        selectedType,
        page,
        pageSize,
      );
      setExpenses(response.items);
      setPagination(response.meta);

      // Fetch summary
      const summaryData = await getSummaryAnalytics(token, start, end);
      setSummary(summaryData);
    } catch (error) {
      console.error("Failed to load expenses:", error);
    } finally {
      setLoading(false);
    }
  };

  const loadCategories = async () => {
    const { data } = await supabase.auth.getSession();
    const token = data.session?.access_token;
    if (!token) return;

    try {
      const cats = await getCategories(token);
      setCategories(cats);
    } catch (error) {
      console.error("Failed to load categories:", error);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  useEffect(() => {
    loadExpenses();
  }, [dateRange, selectedCategoryIds, selectedType, page, pageSize]);

  return (
    <div>
      <SetHeaderTitle
        title="Einnahmen"
        action={
          <div className="flex gap-2">
            <ImportCSVDialog />
            <AddExpenseDialog
              onExpenseAdded={loadExpenses}
              defaultType="income"
            />
          </div>
        }
      />
      <ExpensesTable
        data={expenses}
        loading={loading}
        dateRange={dateRange}
        onDateRangeChange={(range) => {
          setDateRange(range);
          setPage(1);
        }}
        categories={categories}
        selectedCategoryIds={selectedCategoryIds}
        onCategoryIdsChange={(ids) => {
          setSelectedCategoryIds(ids);
          setPage(1);
        }}
        selectedType={selectedType}
        // onTypeChange is not passed here because we want to lock the type
        onExpenseDeleted={loadExpenses}
        onExpenseUpdated={loadExpenses}
        pagination={pagination}
        onPageChange={setPage}
        summaryData={summary}
      />
    </div>
  );
}
