import { renderNodeMetrics } from "@/lib/metrics";

export function GET() {
  return new Response(renderNodeMetrics(), {
    headers: {
      "Content-Type": "text/plain; version=0.0.4; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}
