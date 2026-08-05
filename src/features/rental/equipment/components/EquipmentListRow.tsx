"use client";

import { useState } from "react";
import Image from "next/image";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn, formatCurrencyINR } from "@/lib/utils";
import { Eye, Pencil, Camera, MoreHorizontal, Trash2 } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import type { EquipmentDetail } from "../types";
import {
  categoryBadgeConfig,
  categoryCodeToTab,
  conditionColors,
  equipmentStatusConfig,
} from "../config";
import { useRentalCategories } from "@/features/rental/studio/api/queries";
import { resolveMainCategoryDynamic } from "../utils/resolveCategory";

interface EquipmentListRowProps {
  equipment: EquipmentDetail;
  onDelete?: (id: string) => void;
  onEdit?: (equipment: EquipmentDetail) => void;
}

export function EquipmentListRow({ equipment, onDelete, onEdit }: EquipmentListRowProps) {
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  const { data: categoriesData } = useRentalCategories("equipment");
  const categories = categoriesData?.data?.results || [];

  const rawMainCategoryCode = equipment.rental_item?.main_category?.code;
  const rawMainCategoryName = equipment.rental_item?.main_category?.name;
  const leafCategoryId = equipment.rental_item?.category?.id;

  // Prioritize resolving root main category from the loaded categories tree
  const resolvedTree = leafCategoryId && categories.length
    ? resolveMainCategoryDynamic(categories, leafCategoryId)
    : null;

  const resolvedMain = resolvedTree || (rawMainCategoryCode
    ? { code: rawMainCategoryCode.toLowerCase(), name: rawMainCategoryName }
    : null);

  const mainCategoryCode = resolvedMain?.code ?? "";
  const mainCategoryName = resolvedMain?.name ?? "";
  const subCategoryName = equipment.rental_item?.category?.name ?? "";
  const categoryConf = categoryBadgeConfig[categoryCodeToTab[mainCategoryCode] ?? mainCategoryCode];

  const images = equipment.images?.length
    ? equipment.images
    : equipment.rental_item?.images ?? [];
  const imageUrl = images[0]?.image ?? "";

  const brandName = equipment.brand ?? "";
  const modelName = equipment.model ?? "";
  const displayName = equipment.name || [brandName, modelName].filter(Boolean).join(" ") || "Unnamed Equipment";
  const equipmentCode = equipment.rental_item?.code ?? "";

  const status: "Available" | "Rented Out" =
    equipment.owner === "Rental House" ? "Rented Out" : "Available";
  const statusConf = equipmentStatusConfig[status];

  const condition = equipment.owner === "Rental House" ? "Excellent" : "Good";
  const condColor = conditionColors[condition] ?? "text-zinc-500";

  // Per Day rate extraction
  const rawPerDayRate = equipment.per_day_rate || "";
  const perDayRateNum = rawPerDayRate ? Number(rawPerDayRate) : 0;
  const formattedPerDayRate = perDayRateNum ? formatCurrencyINR(perDayRateNum) : null;

  return (
    <Card className="rounded-xl border-zinc-200/80 hover:shadow-sm transition-all duration-200 group">
      <CardContent className="p-0">
        <div className="flex items-center gap-4 p-3">
          {/* Image */}
          <div className="relative h-[64px] w-[90px] rounded-lg overflow-hidden bg-zinc-100 flex-shrink-0">
            {imageUrl ? (
              <Image
                src={imageUrl}
                alt={displayName}
                fill
                className="object-cover"
                sizes="90px"
              />
            ) : (
              <div className="h-full w-full flex items-center justify-center">
                <Camera className="h-6 w-6 text-zinc-300" />
              </div>
            )}
            {/* EQ Code overlay */}
            {equipmentCode ? (
              <div className="absolute bottom-1 left-1 bg-black/60 backdrop-blur-sm text-white text-[8px] font-medium px-1.5 py-0.5 rounded">
                {equipmentCode}
              </div>
            ) : null}
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="text-[13px] font-semibold text-zinc-800 truncate">
                {displayName}
              </h3>
              {categoryConf && (
                <Badge
                  variant="outline"
                  className={cn(
                    "text-[9px] px-1.5 py-0 h-4 rounded-full border font-medium flex-shrink-0",
                    categoryConf.color,
                    categoryConf.bg,
                    categoryConf.border,
                  )}
                >
                  <categoryConf.icon className="h-2 w-2 mr-0.5" />
                  {mainCategoryName}
                </Badge>
              )}
            </div>
            <p className="text-[11px] text-zinc-400 mt-0.5">
              {brandName && <span>{brandName}</span>}
              {brandName && subCategoryName && (
                <span className="text-zinc-300 mx-1">|</span>
              )}
              {subCategoryName && <span>{subCategoryName}</span>}
            </p>
          </div>

          {/* Stats */}
          <div className="hidden md:flex items-center gap-6 text-center flex-shrink-0">
            <div>
              <p className="text-[10px] text-zinc-400 mb-0.5">Utilization</p>
              <p className="text-[13px] font-bold text-emerald-600">—</p>
            </div>
            <div>
              <p className="text-[10px] text-zinc-400 mb-0.5">Daily Rate</p>
              <p className="text-[13px] font-bold text-zinc-700">
                {perDayRateNum ? `${formattedPerDayRate}` : "—"}
              </p>
            </div>
            <div>
              <p className="text-[10px] text-zinc-400 mb-0.5">Rentals</p>
              <p className="text-[13px] font-bold text-zinc-700">—</p>
            </div>
            <div>
              <p className="text-[10px] text-zinc-400 mb-0.5">Condition</p>
              <p className={cn("text-[13px] font-bold", condColor)}>{condition}</p>
            </div>
          </div>

          {/* Status */}
          <Badge
            variant="outline"
            className={cn(
              "text-[10px] px-2 py-0.5 rounded-full border font-medium flex-shrink-0",
              statusConf.className,
            )}
          >
            <span className={cn("w-1.5 h-1.5 rounded-full mr-1.5 inline-block", statusConf.dot)} />
            {status}
          </Badge>

          {/* Actions */}
          <div className="flex items-center gap-1 flex-shrink-0">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-7 w-7 p-0 text-zinc-400 hover:text-zinc-600"
                >
                  <Eye className="h-3.5 w-3.5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="top" className="text-[11px]">
                View
              </TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-7 w-7 p-0 text-zinc-400 hover:text-zinc-600"
                  onClick={() => onEdit?.(equipment)}
                >
                  <Pencil className="h-3.5 w-3.5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="top" className="text-[11px]">
                Edit
              </TooltipContent>
            </Tooltip>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-7 w-7 p-0 text-zinc-400 hover:text-zinc-600"
                >
                  <MoreHorizontal className="h-3.5 w-3.5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-36">
                <DropdownMenuItem className="text-[12px] cursor-pointer">Duplicate</DropdownMenuItem>
                <DropdownMenuItem
                  className="text-[12px] text-red-600 focus:text-red-600 gap-1.5 cursor-pointer"
                  onClick={() => setDeleteDialogOpen(true)}
                >
                  <Trash2 className="h-3.5 w-3.5 text-red-500" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </CardContent>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent className="max-w-[400px]">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-[16px]">
              Delete "{displayName}"?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-[13px]">
              This will permanently remove{" "}
              <span className="font-medium text-zinc-700">
                {displayName}
              </span>{" "}
              from your inventory, including all associated details. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="text-[12px] h-8">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              className="text-[12px] h-8 bg-red-600 hover:bg-red-700 text-white"
              onClick={() => {
                if (onDelete) {
                  onDelete(equipment.id);
                }
              }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
}
