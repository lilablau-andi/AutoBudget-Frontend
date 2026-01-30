"use client";

// Auf dieser Seite werden alle Transaktionen angezeigt.

import { SetHeaderTitle } from "@/components/app/header-context";
import { ExpensesTable } from "@/components/expenses/expenses-table";
import { useEffect, useState } from "react";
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

import { useExpenses, useSummaryAnalytics } from "@/hooks/use-expenses";
import { useCategories } from "@/hooks/use-categories";
import { useQueryClient } from "@tanstack/react-query";
import { SortingState } from "@tanstack/react-table";

export default function AllExpensesPage() {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);
  const [sorting, setSorting] = useState<SortingState>([]);
  const [selectedCategoryIds, setSelectedCategoryIds] = useState<number[]>([]);
  const [selectedType, setSelectedType] = useState<
    "expense" | "income" | undefined
  >();
  const [dateRange, setDateRange] = useState<DateRange | undefined>({
    from: subDays(new Date(), 30),
    to: new Date(),
  });

  const queryClient = useQueryClient();

  const startStr = dateRange?.from
    ? format(dateRange.from, "yyyy-MM-dd")
    : format(subDays(new Date(), 30), "yyyy-MM-dd");
  const endStr = dateRange?.to
    ? format(dateRange.to, "yyyy-MM-dd")
    : format(new Date(), "yyyy-MM-dd");

  const sortBy = sorting.length > 0 ? sorting[0].id : undefined;
  const sortOrder =
    sorting.length > 0 ? (sorting[0].desc ? "desc" : "asc") : undefined;

  const { data: response, isLoading: expensesLoading } = useExpenses(
    startStr,
    endStr,
    selectedCategoryIds,
    selectedType,
    page,
    pageSize,
    false, // isDraft
    sortBy,
    sortOrder,
  );

  const { data: summary, isLoading: summaryLoading } = useSummaryAnalytics(
    startStr,
    endStr,
  );
  const { data: categories = [], isLoading: categoriesLoading } =
    useCategories();

  const handleRefresh = () => {
    queryClient.invalidateQueries({ queryKey: ["expenses"] });
    queryClient.invalidateQueries({ queryKey: ["summary-analytics"] });
  };

  const loading = expensesLoading || summaryLoading || categoriesLoading;
  const expenses = response?.items ?? [];
  const pagination = response?.meta;

  return (
    <div>
      <SetHeaderTitle
        title="Alle Transaktionen"
        action={
          <div className="flex gap-2">
            <ImportCSVDialog />
            <AddExpenseDialog onExpenseAdded={handleRefresh} />
          </div>
        }
      />
      <ExpensesTable
        data={expenses}
        loading={loading}
        dateRange={dateRange}
        onDateRangeChange={(range: DateRange | undefined) => {
          setDateRange(range);
          setPage(1);
        }}
        categories={categories}
        selectedCategoryIds={selectedCategoryIds}
        onCategoryIdsChange={(ids: number[]) => {
          setSelectedCategoryIds(ids);
          setPage(1);
        }}
        selectedType={selectedType}
        onTypeChange={(type: "expense" | "income" | undefined) => {
          setSelectedType(type);
          setPage(1);
        }}
        sorting={sorting}
        onSortingChange={setSorting}
        onExpenseDeleted={handleRefresh}
        onExpenseUpdated={handleRefresh}
        pagination={pagination}
        onPageChange={setPage}
        summaryData={summary}
      />
    </div>
  );
}
