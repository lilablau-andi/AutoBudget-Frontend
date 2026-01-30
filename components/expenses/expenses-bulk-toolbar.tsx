"use client";

import { Button } from "@/components/ui/button";
import { Calendar02Icon, Delete02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { Category } from "../../lib/types";
import { format } from "date-fns";
import { de } from "date-fns/locale";
import { Calendar } from "@/components/ui/calendar";
import { CategorySelect } from "./category-select";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

interface ExpensesBulkToolbarProps {
  selectedIds: number[];
  categories: Category[];
  onBulkUpdate?: (ids: number[], field: string, value: any) => void;
  onBulkDelete?: (ids: number[]) => void;
  onClearSelection?: () => void;
}

export function ExpensesBulkToolbar({
  selectedIds,
  categories,
  onBulkUpdate,
  onBulkDelete,
  onClearSelection,
}: ExpensesBulkToolbarProps) {
  const [bulkType, setBulkType] = useState<string>("");

  if (selectedIds.length === 0) return null;

  return (
    <div className="flex flex-col items-start justify-between gap-4 py-3 px-4 rounded-lg bg-primary/5 border border-primary/10 animate-in fade-in slide-in-from-top-2 duration-300">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-sm">
            {selectedIds.length}
          </div>
          <span className="text-sm font-medium">
            {selectedIds.length === 1 ? "Eintrag" : "Einträge"} ausgewählt
          </span>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={onClearSelection}
          className="h-8 px-2 text-xs text-muted-foreground hover:text-foreground"
        >
          Auswahl aufheben
        </Button>
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        {/* Type Bulk Edit */}
        <div className="flex items-center gap-1.5">
          <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-tight">
            Typ:
          </span>
          <Select
            value={bulkType}
            onValueChange={(val) => {
              setBulkType(val || "");
              onBulkUpdate?.(selectedIds, "type", val);
            }}
          >
            <SelectTrigger className="w-[110px] h-9 text-xs">
              <SelectValue placeholder="Wählen...">
                {bulkType === "expense"
                  ? "Ausgabe"
                  : bulkType === "income"
                  ? "Einnahme"
                  : null}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="expense">Ausgabe</SelectItem>
              <SelectItem value="income">Einnahme</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Date Bulk Edit */}
        <Popover>
          <PopoverTrigger
            render={
              <Button
                variant="outline"
                size="sm"
                className="h-9 px-3 text-xs font-normal"
              >
                <HugeiconsIcon
                  icon={Calendar02Icon}
                  className="mr-2 h-3.5 w-3.5"
                />
                Datum
              </Button>
            }
          />
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              mode="single"
              selected={undefined}
              onSelect={(date) => {
                if (date) {
                  onBulkUpdate?.(
                    selectedIds,
                    "expense_date",
                    format(date, "yyyy-MM-dd")
                  );
                }
              }}
              initialFocus
              locale={de}
            />
          </PopoverContent>
        </Popover>

        {/* Description Bulk Edit */}
        <Popover>
          <PopoverTrigger
            render={
              <Button
                variant="outline"
                size="sm"
                className="h-9 px-3 text-xs font-normal"
              >
                Beschreibung
              </Button>
            }
          />
          <PopoverContent className="w-80 p-4" align="start">
            <div className="space-y-3">
              <h4 className="font-medium text-sm leading-none">
                Beschreibung ändern
              </h4>
              <div className="flex gap-2">
                <Input
                  placeholder="Neue Beschreibung..."
                  id="bulk-desc-input-main"
                  className="h-9 text-sm"
                />
                <Button
                  size="sm"
                  className="h-9"
                  onClick={() => {
                    const input = document.getElementById(
                      "bulk-desc-input-main"
                    ) as HTMLInputElement;
                    if (input && input.value) {
                      onBulkUpdate?.(selectedIds, "description", input.value);
                    }
                  }}
                >
                  OK
                </Button>
              </div>
            </div>
          </PopoverContent>
        </Popover>

        {/* Category Bulk Edit */}
        <div className="flex items-center gap-1.5">
          <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-tight">
            Kategorie:
          </span>
          <div className="w-[160px]">
            <CategorySelect
              value=""
              onValueChange={(val) => {
                onBulkUpdate?.(selectedIds, "category_id", parseInt(val));
              }}
              categories={categories}
              placeholder="Wählen..."
              type={(bulkType as "expense" | "income") || "expense"}
            />
          </div>
        </div>

        <AlertDialog>
          <AlertDialogTrigger
            render={
              <Button
                variant="destructive"
                size="sm"
                className="h-9 px-3 text-xs"
              >
                <HugeiconsIcon
                  icon={Delete02Icon}
                  className="mr-2 h-3.5 w-3.5"
                />
                Löschen
              </Button>
            }
          />
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Bist du dir sicher?</AlertDialogTitle>
              <AlertDialogDescription>
                Diese Aktion kann nicht rückgängig gemacht werden. Es werden{" "}
                {selectedIds.length}{" "}
                {selectedIds.length === 1 ? "Eintrag" : "Einträge"} dauerhaft
                aus der Datenbank entfernt.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Abbrechen</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => onBulkDelete?.(selectedIds)}
                variant="destructive"
              >
                Löschen
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
}
