"use client";

import { useState } from "react";
import Image from "next/image";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn, formatCurrencyINR } from "@/lib/utils";
import {
  Eye,
  Pencil,
  MoreHorizontal,
  Activity,
  IndianRupee,
  BarChart3,
  Camera,
  Trash2,
} from "lucide-react";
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

interface EquipmentGridCardProps {
  equipment: EquipmentDetail;
  onDelete?: (id: string) => void;
  onEdit?: (equipment: EquipmentDetail) => void;
}

export function EquipmentGridCard({ equipment, onDelete, onEdit }: EquipmentGridCardProps) {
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

  // Use equipment-level images first, then rental_item images
  const images = equipment.images?.length
    ? equipment.images
    : equipment.rental_item?.images ?? [];
  const imageUrl = images[0]?.image ?? "";

  const brandName = equipment.brand ?? "";
  const modelName = equipment.model ?? "";
  const displayName = equipment.name || [brandName, modelName].filter(Boolean).join(" ") || "Unnamed Equipment";
  const equipmentCode = equipment.rental_item?.code ?? "";

  // Status — derive from owner or randomize for demo
  const status: "Available" | "Rented Out" =
    equipment.owner === "Rental House" ? "Rented Out" : "Available";
  const statusConf = equipmentStatusConfig[status];

  // Condition placeholder (not in API yet)
  const condition = equipment.owner === "Rental House" ? "Excellent" : "Good";

  // Per Day rate extraction
  const rawPerDayRate = equipment.per_day_rate || "";
  const perDayRateNum = rawPerDayRate ? Number(rawPerDayRate) : 0;
  const formattedPerDayRate = perDayRateNum ? formatCurrencyINR(perDayRateNum) : null;

  return (
    <Card className="rounded-xl border-zinc-200/80 overflow-hidden hover:shadow-md transition-all duration-200 group">
      <CardContent className="p-0">
        {/* Image Section */}
        <div className="relative h-[160px] bg-zinc-100 overflow-hidden">
          {imageUrl ? (
            <Image
              src={imageUrl}
              alt={displayName}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-300"
              sizes="(max-width: 768px) 100vw, 300px"
            />
          ) : (
            <div className="h-full w-full flex items-center justify-center bg-zinc-100">
              <Camera className="h-10 w-10 text-zinc-300" />
            </div>
          )}

          {/* Status Badge */}
          <div className="absolute top-2.5 right-2.5">
            <Badge
              variant="outline"
              className={cn(
                "text-[10px] px-2 py-0.5 rounded-full border font-medium shadow-sm",
                statusConf.className,
              )}
            >
              <span className={cn("w-1.5 h-1.5 rounded-full mr-1.5 inline-block", statusConf.dot)} />
              {status}
            </Badge>
          </div>

          {/* Brand overlay */}
          {brandName && (
            <div className="absolute bottom-2 left-2 bg-black/60 backdrop-blur-sm text-white text-[10px] font-medium px-2 py-0.5 rounded">
              {brandName}
            </div>
          )}
        </div>

        {/* Content */}
        <div className="p-3.5">
          {/* Title & Code */}
          <h3 className="text-[14px] font-semibold text-zinc-800 truncate leading-tight">
            {displayName}
          </h3>
          {(equipmentCode || subCategoryName) && (
            <p className="text-[11px] text-zinc-400 mt-0.5">
              {equipmentCode}
              {equipmentCode && subCategoryName && (
                <>
                  {" "}
                  <span className="text-zinc-300">|</span>{" "}
                </>
              )}
              {subCategoryName}
            </p>
          )}

          {/* Category & Condition badges */}
          <div className="flex items-center gap-1.5 mt-2">
            {categoryConf && (
              <Badge
                variant="outline"
                className={cn(
                  "text-[10px] px-2 py-0 h-5 rounded-full border font-medium",
                  categoryConf.color,
                  categoryConf.bg,
                  categoryConf.border,
                )}
              >
                <categoryConf.icon className="h-2.5 w-2.5 mr-1" />
                {mainCategoryName}
              </Badge>
            )}
            <Badge
              variant="outline"
              className={cn(
                "text-[10px] px-2 py-0 h-5 rounded-full border font-medium",
                condition === "Excellent"
                  ? "text-emerald-600 bg-emerald-50 border-emerald-200/60"
                  : "text-amber-600 bg-amber-50 border-amber-200/60",
              )}
            >
              {condition}
            </Badge>
          </div>

          {/* Specs */}
          <div className="mt-3 space-y-1.5">
            {equipment.rental_item?.category?.name && (
              <div className="flex justify-between text-[11px]">
                <span className="text-zinc-400">Type</span>
                <span className="text-zinc-700 font-medium">{subCategoryName}</span>
              </div>
            )}
            {equipment.serial_number && (
              <div className="flex justify-between text-[11px]">
                <span className="text-zinc-400">Serial No.</span>
                <span className="text-zinc-700 font-medium">{equipment.serial_number}</span>
              </div>
            )}
            {equipment.owner && (
              <div className="flex justify-between text-[11px]">
                <span className="text-zinc-400">Owner</span>
                <span className="text-zinc-700 font-medium truncate ml-3">{equipment.owner}</span>
              </div>
            )}
          </div>

          {/* Stats Row */}
          <div className="flex items-center justify-between mt-3 pt-3 border-t border-zinc-100">
            <div className="text-center">
              <div className="flex items-center justify-center gap-0.5">
                <Activity className="h-2.5 w-2.5 text-emerald-500" />
                <span className="text-[13px] font-bold text-emerald-600">—</span>
              </div>
              <p className="text-[9px] text-zinc-400 mt-0.5">Utilization</p>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center gap-0.5">
                <IndianRupee className="h-2.5 w-2.5 text-zinc-400" />
                <span className="text-[13px] font-bold text-zinc-700">{perDayRateNum ? `${formattedPerDayRate}` : "—"}</span>
              </div>
              <p className="text-[9px] text-zinc-400 mt-0.5">Per Day</p>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center gap-0.5">
                <BarChart3 className="h-2.5 w-2.5 text-blue-500" />
                <span className="text-[13px] font-bold text-zinc-700">—</span>
              </div>
              <p className="text-[9px] text-zinc-400 mt-0.5">Rentals</p>
            </div>
          </div>

          {/* Utilization bar placeholder */}
          <div className="mt-2 h-1.5 bg-zinc-100 rounded-full overflow-hidden">
            <div className="h-full bg-zinc-200 rounded-full" style={{ width: "0%" }} />
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2 mt-3">
            <Button
              variant="outline"
              size="sm"
              className="flex-1 h-8 text-[11px] gap-1.5 border-zinc-200/80 text-zinc-600 hover:bg-zinc-50 rounded-lg"
            >
              <Eye className="h-3 w-3" />
              View
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="flex-1 h-8 text-[11px] gap-1.5 border-zinc-200/80 text-zinc-600 hover:bg-zinc-50 rounded-lg"
              onClick={() => onEdit?.(equipment)}
            >
              <Pencil className="h-3 w-3" />
              Edit
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-8 w-8 p-0 border-zinc-200/80 text-zinc-400 hover:text-zinc-600 rounded-lg"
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
