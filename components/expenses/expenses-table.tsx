"use client";

import {
  ColumnFiltersState,
  getFilteredRowModel,
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  SortingState,
  useReactTable,
} from "@tanstack/react-table";
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useState, useMemo } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Expense,
  Category,
  PaginationMeta,
  SummaryAnalytics,
} from "../../lib/types";
import { ExpensesTableToolbar } from "./expenses-table-toolbar";
import { SummaryValue } from "../analytics/summary-value";
import { columns } from "./expenses-table-columns";
import { DateRange } from "react-day-picker";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
interface ExpensesTableProps {
  data: Expense[];
  loading?: boolean;
  dateRange?: DateRange;
  onDateRangeChange: (range: DateRange | undefined) => void;
  categories: Category[];
  selectedCategoryIds: number[];
  onCategoryIdsChange: (ids: number[]) => void;
  onExpenseDeleted?: () => void;
  onExpenseUpdated?: () => void;
  pagination?: PaginationMeta;
  onPageChange?: (page: number) => void;
  selectedType?: "expense" | "income";
  onTypeChange?: (type: "expense" | "income" | undefined) => void;
  summaryData?: SummaryAnalytics;
  sorting?: SortingState;
  onSortingChange?: OnChangeFn<SortingState>;
}

import { useExpenseMutations } from "../../hooks/use-expenses";
import { toast } from "sonner";
import { OnChangeFn } from "@tanstack/react-table";

export function ExpensesTable({
  data,
  loading,
  dateRange,
  onDateRangeChange,
  categories,
  selectedCategoryIds,
  onCategoryIdsChange,
  onExpenseDeleted,
  onExpenseUpdated,
  pagination,
  onPageChange,
  selectedType,
  onTypeChange,
  summaryData,
  sorting,
  onSortingChange,
}: ExpensesTableProps) {
  // const [sorting, setSorting] = useState<SortingState>([]); // Lifted up
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [rowSelection, setRowSelection] = useState({});

  const { bulkUpdateExpenses, bulkDeleteExpenses } = useExpenseMutations();

  const table = useReactTable({
    data,
    columns,
    state: {
      sorting,
      columnFilters,
      rowSelection,
    },
    enableRowSelection: true,
    onRowSelectionChange: setRowSelection,
    onSortingChange: onSortingChange,
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getRowId: (row) => row.id.toString(),
    meta: {
      onExpenseDeleted,
      onExpenseUpdated,
    },
  });

  const selectedIds = Object.keys(rowSelection)
    .map(Number)
    .filter((id) => !isNaN(id));

  const handleBulkUpdate = async (ids: number[], field: string, value: any) => {
    try {
      await bulkUpdateExpenses({ ids, data: { [field]: value } });
      toast.success(`${ids.length} Transaktionen aktualisiert`);
      setRowSelection({});
      onExpenseUpdated?.();
    } catch (error) {
      console.error("Bulk update failed:", error);
      toast.error("Fehler beim Aktualisieren der Transaktionen");
    }
  };

  const handleBulkDelete = async (ids: number[]) => {
    try {
      await bulkDeleteExpenses(ids);
      toast.success(`${ids.length} Transaktionen gelöscht`);
      setRowSelection({});
      onExpenseDeleted?.();
    } catch (error) {
      console.error("Bulk delete failed:", error);
      toast.error("Fehler beim Löschen der Transaktionen");
    }
  };

  return (
    <>
      <ExpensesTableToolbar
        dateRange={dateRange}
        onDateRangeChange={onDateRangeChange}
        categories={categories}
        selectedCategoryIds={selectedCategoryIds}
        onCategoryIdsChange={onCategoryIdsChange}
        selectedType={selectedType}
        onTypeChange={onTypeChange}
        selectedIds={selectedIds}
        onBulkUpdate={handleBulkUpdate}
        onBulkDelete={handleBulkDelete}
        onClearSelection={() => setRowSelection({})}
      />
      <div>
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id}>
                    {flexRender(
                      header.column.columnDef.header,
                      header.getContext(),
                    )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>

          <TableBody>
            {loading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i}>
                  {columns.map((_, j) => (
                    <TableCell key={j}>
                      <Skeleton className="h-4 w-full" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : table.getRowModel().rows.length > 0 ? (
              table.getRowModel().rows.map((row) => (
                <TableRow key={row.id}>
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext(),
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center"
                >
                  Keine Ergebnisse.
                </TableCell>
              </TableRow>
            )}
          </TableBody>

          <TableFooter>
            <TableRow>
              <TableCell colSpan={5}>Gesamt</TableCell>
              <TableCell colSpan={1} className="text-right">
                <SummaryValue
                  value={
                    selectedType === "expense"
                      ? summaryData?.total_expenses
                      : selectedType === "income"
                        ? summaryData?.total_income
                        : summaryData?.net_balance
                  }
                  type={selectedType || "all"}
                  loading={!summaryData}
                />
              </TableCell>
              <TableCell></TableCell>
            </TableRow>
          </TableFooter>
        </Table>
      </div>

      {pagination && pagination.total_pages > 1 && (
        <div className="py-4">
          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  href="#"
                  onClick={(e) => {
                    e.preventDefault();
                    if (pagination.page > 1) {
                      onPageChange?.(pagination.page - 1);
                    }
                  }}
                  className={
                    pagination.page === 1
                      ? "pointer-events-none opacity-50"
                      : "cursor-pointer"
                  }
                />
              </PaginationItem>

              {Array.from({ length: pagination.total_pages }).map((_, i) => {
                const pageNum = i + 1;
                // Show current page, first, last, and pages around current
                if (
                  pageNum === 1 ||
                  pageNum === pagination.total_pages ||
                  (pageNum >= pagination.page - 1 &&
                    pageNum <= pagination.page + 1)
                ) {
                  return (
                    <PaginationItem key={pageNum}>
                      <PaginationLink
                        href="#"
                        isActive={pagination.page === pageNum}
                        onClick={(e) => {
                          e.preventDefault();
                          onPageChange?.(pageNum);
                        }}
                      >
                        {pageNum}
                      </PaginationLink>
                    </PaginationItem>
                  );
                } else if (
                  pageNum === pagination.page - 2 ||
                  pageNum === pagination.page + 2
                ) {
                  return (
                    <PaginationItem key={pageNum}>
                      <PaginationEllipsis />
                    </PaginationItem>
                  );
                }
                return null;
              })}

              <PaginationItem>
                <PaginationNext
                  href="#"
                  onClick={(e) => {
                    e.preventDefault();
                    if (pagination.page < pagination.total_pages) {
                      onPageChange?.(pagination.page + 1);
                    }
                  }}
                  className={
                    pagination.page === pagination.total_pages
                      ? "pointer-events-none opacity-50"
                      : "cursor-pointer"
                  }
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
      )}
    </>
  );
}
