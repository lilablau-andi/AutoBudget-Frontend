"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { HugeiconsIcon } from "@hugeicons/react";
import { PlusSignIcon } from "@hugeicons/core-free-icons";
import { useCategories } from "@/hooks/use-categories";
import { toast } from "sonner";
import { useBudgets } from "@/hooks/use-budgets";

export function CreateBudgetDialog() {
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState("");
  const [categoryId, setCategoryId] = useState<string>("");

  const { data: categories = [] } = useCategories();
  const { budgets, createBudget, isCreating } = useBudgets();

  // Filter categories that already have a budget
  const availableCategories = categories.filter(
    (c) => c.type === "expense" && !budgets.some((b) => b.category.id === c.id),
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!categoryId || !amount) return;

    try {
      await createBudget({
        category_id: parseInt(categoryId),
        amount: parseFloat(amount),
        period: "monthly",
      });
      toast.success("Budget erstellt");
      setOpen(false);
      setAmount("");
      setCategoryId("");
    } catch (e) {
      toast.error("Fehler beim Erstellen");
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button>
            <HugeiconsIcon icon={PlusSignIcon} className="mr-2 h-4 w-4" />
            Budget erstellen
          </Button>
        }
      />
      <DialogContent className="sm:max-w-[425px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Neues Budget</DialogTitle>
            <DialogDescription>
              Lege ein monatliches Limit für eine Kategorie fest.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="category">Kategorie</Label>
              <Select
                value={categoryId}
                onValueChange={(val) => setCategoryId(val ?? "")}
                required
              >
                <SelectTrigger className="w-full max-w-48">
                  <SelectValue placeholder="Wähle eine Kategorie">
                    {
                      availableCategories.find(
                        (c) => c.id.toString() === categoryId,
                      )?.name
                    }
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {availableCategories.map((cat) => (
                    <SelectItem key={cat.id} value={cat.id.toString()}>
                      {cat.name}
                    </SelectItem>
                  ))}
                  {availableCategories.length === 0 && (
                    <SelectItem value="none" disabled>
                      Keine Kategorien verfügbar
                    </SelectItem>
                  )}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="amount">Limit (€)</Label>
              <Input
                id="amount"
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="z.B. 500.00"
                min="0.01"
                step="0.01"
                required
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="submit" disabled={isCreating || !categoryId}>
              {isCreating ? "Speichert..." : "Erstellen"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
