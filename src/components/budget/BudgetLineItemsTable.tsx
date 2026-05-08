"use client";

import { Search, ArrowUpDown, ArrowUp, Plus } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";

export interface LineItem {
  id: string;
  name: string;
  roleService: string;
  rate: number;
  days: number;
  subtotal: number;
}

interface BudgetLineItemsTableProps {
  items?: LineItem[];
  onCreateItem?: () => void;
  onAddLineItem?: () => void;
}

export default function BudgetLineItemsTable({
  items = [],
  onCreateItem,
  onAddLineItem,
}: BudgetLineItemsTableProps) {
  return (
    <div className="flex flex-col gap-4">
      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent border-b border-gray-100">
              <TableHead className="w-12 pl-4">
                <Checkbox disabled={items.length === 0} />
              </TableHead>
              <TableHead className="text-gray-700 font-semibold text-sm">
                <button className="flex items-center gap-1.5 cursor-pointer hover:text-gray-900">
                  Name / Agency
                  <ArrowUp className="w-3.5 h-3.5 text-gray-400" />
                </button>
              </TableHead>
              <TableHead className="text-gray-700 font-semibold text-sm">
                <button className="flex items-center gap-1.5 cursor-pointer hover:text-gray-900">
                  Role / Service
                  <ArrowUpDown className="w-3.5 h-3.5 text-gray-400" />
                </button>
              </TableHead>
              <TableHead className="text-gray-700 font-semibold text-sm">
                <button className="flex items-center gap-1.5 cursor-pointer hover:text-gray-900">
                  Rate
                  <ArrowUpDown className="w-3.5 h-3.5 text-gray-400" />
                </button>
              </TableHead>
              <TableHead className="text-gray-700 font-semibold text-sm">
                <button className="flex items-center gap-1.5 cursor-pointer hover:text-gray-900">
                  Days
                  <ArrowUpDown className="w-3.5 h-3.5 text-gray-400" />
                </button>
              </TableHead>
              <TableHead className="text-gray-700 font-semibold text-sm text-right pr-4">
                <button className="flex items-center gap-1.5 cursor-pointer hover:text-gray-900 ml-auto">
                  Subtotal
                  <ArrowUpDown className="w-3.5 h-3.5 text-gray-400" />
                </button>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.length > 0 ? (
              items.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="pl-4">
                    <Checkbox />
                  </TableCell>
                  <TableCell className="text-sm text-gray-900">{item.name}</TableCell>
                  <TableCell className="text-sm text-gray-600">{item.roleService}</TableCell>
                  <TableCell className="text-sm text-gray-600">₹{item.rate.toLocaleString("en-IN")}</TableCell>
                  <TableCell className="text-sm text-gray-600">{item.days}</TableCell>
                  <TableCell className="text-sm text-gray-900 font-medium text-right pr-4">
                    ₹{item.subtotal.toLocaleString("en-IN")}
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={6} className="py-16">
                  <div className="flex flex-col items-center justify-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center">
                      <Search className="w-5 h-5 text-gray-400" />
                    </div>
                    <p className="text-sm text-gray-500">
                      No items found in this category.
                    </p>
                    <button
                      className="text-sm text-blue-500 font-medium hover:text-blue-600 cursor-pointer hover:underline"
                      onClick={onCreateItem}
                    >
                      Create your first item
                    </button>
                  </div>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Add New Line Item button */}
      <div className="bg-[#F8FAFC] border-t border-[#E2E8F0] rounded-b-xl px-4 py-4">
        <button
          onClick={onAddLineItem}
          className="w-full flex items-center justify-center gap-2 py-3.5 border-2 border-dashed border-gray-200 rounded-xl text-sm text-gray-500 font-medium hover:border-gray-300 hover:text-gray-600 hover:bg-white/60 transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add New Line Item form Department
        </button>
      </div>
    </div>
  );
}
