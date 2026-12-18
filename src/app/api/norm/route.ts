import { listCheckins, listCheckouts, listChecks, normPlot } from "@/lib/store";
import { areaNorm } from "@/lib/season";
import { isDemo, notDemo } from "@/lib/areas";

// Public: one yes/no for the Done screen. Yes only when the plot's area had at least 5 visits in the last
// 7 days and at least 60% of them were left clean. No counts leave the server.
export async function GET(req: Request) {
  const plot = normPlot(new URL(req.url).searchParams.get("plot"));
  if (!plot) return Response.json({ error: "plot" }, { status: 400 });
  if (isDemo(plot)) return Response.json({ norm: false }, { headers: { "cache-control": "no-store" } });
  const [ins0, outs0, checks0] = await Promise.all([listCheckins(), listCheckouts(), listChecks()]);
  const [ins, outs, checks] = [notDemo(ins0), notDemo(outs0), notDemo(checks0)];
  return Response.json({ norm: areaNorm(plot, ins, outs, checks) }, { headers: { "cache-control": "no-store" } });
}
