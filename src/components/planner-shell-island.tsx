"use client";

import dynamic from "next/dynamic";
import PlannerShellSkeleton from "./planner-shell-skeleton";

const PlannerShellIsland = dynamic(() => import("./planner-shell"), {
  ssr: false,
  loading: () => <PlannerShellSkeleton />,
});

export default PlannerShellIsland;
