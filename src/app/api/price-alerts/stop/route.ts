import { stopPriceAlerts } from "@/lib/server/db";
import { leadFromStopUrl } from "@/lib/server/stop-alerts";

function page(status: number, title: string, body: string): Response {
  return new Response(
    `<!DOCTYPE html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${title}</title>
<body style="margin:0;min-height:100vh;display:grid;place-content:center;padding:24px;background:#f6f1e6;color:#1a1a1d;font:18px/1.5 system-ui,sans-serif;text-align:center"><h1>${title}</h1>${body}</body></html>`,
    { status, headers: { "Content-Type": "text/html; charset=utf-8" } },
  );
}

const badLink = () => page(400, "This link does not work", "<p>Please use the link from your latest email.</p>");

/**
 * The link in the email only opens a question. Some email apps open every link to check it,
 * and that must not stop anyone's emails.
 */
export async function GET(request: Request): Promise<Response> {
  if (leadFromStopUrl(request.url) === null) return badLink();
  return page(
    200,
    "Stop price emails?",
    `<form method="post"><button style="padding:14px 28px;border:0;border-radius:99px;background:#1a1a1d;color:#fff;font:inherit;font-weight:600;cursor:pointer">Yes, stop them</button></form>`,
  );
}

export async function POST(request: Request): Promise<Response> {
  const leadId = leadFromStopUrl(request.url);
  if (leadId === null) return badLink();
  try {
    await stopPriceAlerts(leadId);
    return page(200, "Done", "<p>You will not get price emails from us again.</p>");
  } catch (err) {
    console.error("POST /api/price-alerts/stop failed", err);
    return page(503, "Please try again", "<p>We could not save this right now.</p>");
  }
}
