"use client";

import { api } from "@/shared/lib/api/client";
import React, { useEffect } from "react";

export default function AuditionPipeline() {
  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await api.get("/audition-projects/project-setup/");
        console.log("TAKE DATA:", res.data);
      } catch (error) {
        console.error("Failed to fetch audition pipeline", error);
      }
    };

    fetchData();
  }, []);

  return <div>AuditionPipeline</div>;
}
