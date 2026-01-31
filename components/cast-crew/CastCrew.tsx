"use client";

import react from "react";
import Sidebar from "@/components/cast-crew/Sidebar";
import Topbar from "@/components/home/topbar";
import Overview from "./components/Overview/Overview";

export default function CastCrew({ user }: any) {
  console.log("User in CastCrew:", user);
  return <Overview />;
}
