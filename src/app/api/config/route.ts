import { phoneOn, rewardsLive } from "@/lib/camp";

// What the arrival screen may offer: the number field only when the server can hash it (CAMP_SALT set), and
// whether rewards are live on real plots (REWARDS_LIVE=1, only once a prize is confirmed in writing).
export async function GET() {
  return Response.json({ phone: phoneOn(), rewardsLive: rewardsLive() }, { headers: { "cache-control": "no-store" } });
}
