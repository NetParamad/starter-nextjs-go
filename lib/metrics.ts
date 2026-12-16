const startedAt = Date.now();

export function renderNodeMetrics() {
  const memory = process.memoryUsage();
  const lines = [
    "# HELP nextjs_node_uptime_seconds Process uptime in seconds.",
    "# TYPE nextjs_node_uptime_seconds gauge",
    `nextjs_node_uptime_seconds ${((Date.now() - startedAt) / 1000).toFixed(3)}`,
    "# HELP nextjs_node_heap_used_bytes Node.js heap used in bytes.",
    "# TYPE nextjs_node_heap_used_bytes gauge",
    `nextjs_node_heap_used_bytes ${memory.heapUsed}`,
    "# HELP nextjs_node_rss_bytes Node.js resident set size in bytes.",
    "# TYPE nextjs_node_rss_bytes gauge",
    `nextjs_node_rss_bytes ${memory.rss}`,
  ];
  return `${lines.join("\n")}\n`;
}
