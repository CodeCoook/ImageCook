import { adsEnabled, publisherIdForAdsTxt } from "@/lib/ads";

export const dynamic = "force-static";

/**
 * /ads.txt — authorises Google to sell ads on this domain.
 * Generated from NEXT_PUBLIC_ADSENSE_CLIENT so it never drifts from the ad code.
 */
export function GET() {
  const body = adsEnabled()
    ? `google.com, ${publisherIdForAdsTxt()}, DIRECT, f08c47fec0942fa0\n`
    : "# ads.txt — set NEXT_PUBLIC_ADSENSE_CLIENT to publish your AdSense publisher line.\n";
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
