import { listCheckins, listCheckouts, listChecks, normPlot } from "@/lib/store";
import { areaNorm } from "@/lib/season";

// Public: one yes/no for the Done screen. Yes only when the plot's area had at least 5 visits in the last
// 7 days and at least 60% of them were left clean. No counts leave the server.
export async function GET(req: Request) {
  const plot = normPlot(new URL(req.url).searchParams.get("plot"));
  if (!plot) return Response.json({ error: "plot" }, { status: 400 });
  const [ins, outs, checks] = await Promise.all([listCheckins(), listCheckouts(), listChecks()]);
  return Response.json({ norm: areaNorm(plot, ins, outs, checks) }, { headers: { "cache-control": "no-store" } });
}
