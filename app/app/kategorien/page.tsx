"use client";

import { SetHeaderTitle } from "@/components/app/header-context";
import { CategoriesTable } from "@/components/categories/categories-table";
import AddCategoryDialog from "@/components/categories/add-category-dialog";
import { CategoryAnalyticsChart } from "@/components/categories/category-analytics-chart";
import { Separator } from "@/components/ui/separator";
import { useCategories } from "@/hooks/use-categories";
import { useQueryClient } from "@tanstack/react-query";

export default function Kategorien() {
  const { data: categories = [], isLoading: loading } = useCategories();
  const queryClient = useQueryClient();

  const handleRefresh = () => {
    queryClient.invalidateQueries({ queryKey: ["categories"] });
  };

  return (
    <div>
      <SetHeaderTitle
        title="Kategorien"
        action={<AddCategoryDialog onCategoryAdded={handleRefresh} />}
      />
      <div className="space-y-8">
        <CategoriesTable
          data={categories}
          loading={loading}
          onCategoryDeleted={handleRefresh}
          onCategoryUpdated={handleRefresh}
        />
        <Separator />
        <CategoryAnalyticsChart />
      </div>
    </div>
  );
}
