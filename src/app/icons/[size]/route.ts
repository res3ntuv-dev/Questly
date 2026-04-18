import { NextRequest } from "next/server";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ size: string }> }
) {
  const { size } = await params;
  const s = parseInt(size) || 192;
  const radius = Math.round(s * 0.16);
  const fontSize = Math.round(s * 0.62);
  const strokeWidth = Math.round(s * 0.03);

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${s} ${s}" width="${s}" height="${s}">
  <rect width="${s}" height="${s}" rx="${radius}" fill="#FFE500"/>
  <rect x="${strokeWidth / 2}" y="${strokeWidth / 2}" width="${s - strokeWidth}" height="${s - strokeWidth}" rx="${radius}" fill="none" stroke="#000" stroke-width="${strokeWidth}"/>
  <text x="${s / 2}" y="${s * 0.72}" font-family="Arial Black, sans-serif" font-weight="900" font-size="${fontSize}" text-anchor="middle" fill="#000">Q</text>
</svg>`;

  return new Response(svg, {
    headers: {
      "Content-Type": "image/svg+xml",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
