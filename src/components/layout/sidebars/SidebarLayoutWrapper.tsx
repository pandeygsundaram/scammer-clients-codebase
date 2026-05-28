"use client";

import React from "react";
import { useLayoutStore } from "@/store/useLayoutStore";
import { motion } from "framer-motion";

export default function SidebarLayoutWrapper({
  children,
  className = "",
  style = {},
}: {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}) {
  const { sidebarExpanded } = useLayoutStore();

  return (
    <div className={`flex min-h-screen ${className || "bg-gray-50 text-gray-800"}`} style={style}>
      <motion.div
        className="flex w-full"
        initial={false}
        animate={{
          paddingLeft: sidebarExpanded ? 216 : 80,
        }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
      >
        {children}
      </motion.div>
    </div>
  );
}
