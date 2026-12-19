import { OG_SIZE, renderOgImage } from "@/lib/server/og";

export const alt = "Arthsetu: stop paying too much for AI";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return renderOgImage(null);
}
