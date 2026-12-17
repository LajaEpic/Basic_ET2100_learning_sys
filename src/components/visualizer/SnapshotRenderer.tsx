"use client";

import type { StructureSnapshot } from "@/lib/viz/types";
import { ArrayVisualizer } from "./renderers/ArrayVisualizer";
import { LinkedListVisualizer } from "./renderers/LinkedListVisualizer";
import { StackQueueVisualizer } from "./renderers/StackQueueVisualizer";
import { RecursionVisualizer } from "./renderers/RecursionVisualizer";
import { TreeVisualizer } from "./renderers/TreeVisualizer";
import { GraphVisualizer } from "./renderers/GraphVisualizer";

interface SnapshotRendererProps {
  snapshot: StructureSnapshot;
}

export function SnapshotRenderer({ snapshot }: SnapshotRendererProps) {
  switch (snapshot.kind) {
    case "array":
      return <ArrayVisualizer snapshot={snapshot} />;
    case "linked_list":
      return <LinkedListVisualizer snapshot={snapshot} />;
    case "stack_queue":
      return <StackQueueVisualizer snapshot={snapshot} />;
    case "recursion_tree":
      return <RecursionVisualizer snapshot={snapshot} />;
    case "tree":
      return <TreeVisualizer snapshot={snapshot} />;
    case "graph":
      return <GraphVisualizer snapshot={snapshot} />;
  }
}
