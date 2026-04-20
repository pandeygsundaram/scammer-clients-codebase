"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { FileText, Eye, Download } from "lucide-react";
import React from "react";

interface Script {
  id: number;
  title: string;
  project: string;
  version: string;
  pages: number;
  lastModified: string;
  status: string;
}

interface ScriptsTableProps {
  scripts: Script[];
  getScriptStatusColor: (status: string) => string;
}

export const ScriptsTable: React.FC<ScriptsTableProps> = ({
  scripts,
  getScriptStatusColor,
}) => {
  return (
    <Card className="border border-zinc-200 rounded-3xl shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-zinc-100 bg-zinc-50/50">
              <th
                className="px-6 py-4 text-left text-zinc-900 text-[13px]"
                style={{
                  fontFamily: "Poppins, sans-serif",
                  fontWeight: 600,
                }}
              >
                Script Title
              </th>
              <th
                className="px-6 py-4 text-left text-zinc-900 text-[13px]"
                style={{
                  fontFamily: "Poppins, sans-serif",
                  fontWeight: 600,
                }}
              >
                Project
              </th>
              <th
                className="px-6 py-4 text-left text-zinc-900 text-[13px]"
                style={{
                  fontFamily: "Poppins, sans-serif",
                  fontWeight: 600,
                }}
              >
                Version
              </th>
              <th
                className="px-6 py-4 text-left text-zinc-900 text-[13px]"
                style={{
                  fontFamily: "Poppins, sans-serif",
                  fontWeight: 600,
                }}
              >
                Pages
              </th>
              <th
                className="px-6 py-4 text-left text-zinc-900 text-[13px]"
                style={{
                  fontFamily: "Poppins, sans-serif",
                  fontWeight: 600,
                }}
              >
                Status
              </th>
              <th
                className="px-6 py-4 text-left text-zinc-900 text-[13px]"
                style={{
                  fontFamily: "Poppins, sans-serif",
                  fontWeight: 600,
                }}
              >
                Last Modified
              </th>
              <th
                className="px-6 py-4 text-right text-zinc-900 text-[13px]"
                style={{
                  fontFamily: "Poppins, sans-serif",
                  fontWeight: 600,
                }}
              >
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {scripts.map((script) => (
              <tr
                key={script.id}
                className="border-b border-zinc-100 hover:bg-zinc-50/50 transition-colors"
              >
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 bg-blue-50 rounded-lg flex items-center justify-center border border-blue-100">
                      <FileText className="w-4 h-4 text-blue-600" />
                    </div>
                    <span
                      className="text-zinc-900 text-[14px]"
                      style={{
                        fontFamily: "Poppins, sans-serif",
                        fontWeight: 500,
                      }}
                    >
                      {script.title}
                    </span>
                  </div>
                </td>
                <td
                  className="px-6 py-4 text-zinc-500 text-[13px]"
                  style={{ fontFamily: "Poppins, sans-serif" }}
                >
                  {script.project}
                </td>
                <td className="px-6 py-4">
                  <Badge
                    variant="outline"
                    className="border-zinc-200 text-zinc-500 bg-white"
                    style={{ fontFamily: "Poppins, sans-serif" }}
                  >
                    {script.version}
                  </Badge>
                </td>
                <td
                  className="px-6 py-4 text-zinc-500 text-[13px]"
                  style={{ fontFamily: "Poppins, sans-serif" }}
                >
                  {script.pages}
                </td>
                <td className="px-6 py-4">
                  <Badge
                    className={getScriptStatusColor(script.status)}
                    style={{ fontFamily: "Poppins, sans-serif" }}
                  >
                    {script.status.charAt(0).toUpperCase() +
                      script.status.slice(1)}
                  </Badge>
                </td>
                <td
                  className="px-6 py-4 text-zinc-500 text-[13px]"
                  style={{ fontFamily: "Poppins, sans-serif" }}
                >
                  {script.lastModified}
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center justify-end gap-2">
                    <Button
                      variant="ghost"
                      className="w-8 h-8 p-0 hover:bg-blue-50 text-zinc-400 hover:text-blue-600 rounded-lg"
                    >
                      <Eye className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      className="w-8 h-8 p-0 hover:bg-blue-50 text-zinc-400 hover:text-blue-600 rounded-lg"
                    >
                      <Download className="w-4 h-4" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
};
