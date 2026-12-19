import { OG_SIZE, renderOgImage } from "@/lib/server/og";
import { loadReport } from "@/lib/server/reports";

export const alt = "Arthsetu AI cost report: how much this company could save each month";
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  // A broken database shouldn't break the preview: fall back to the generic card.
  const loaded = await loadReport(id).catch(() => null);
  return renderOgImage(loaded?.report ?? null);
}
