import { anthropic } from "@ai-sdk/anthropic";
import { generateText } from "ai";
import type { PdfExtract } from "@/lib/accessibility/pdf-extract";
import {
  applyAssetSrc,
  sanitizeCompanionHtml,
} from "@/lib/accessibility/sanitize-html";

export function isDocumentAiConfigured() {
  return Boolean(process.env.ANTHROPIC_API_KEY?.trim());
}

function stripFences(text: string) {
  const trimmed = text.trim();
  const fenced = trimmed.match(/^```(?:html)?\s*([\s\S]*?)```$/i);
  return (fenced ? fenced[1] : trimmed).trim();
}

export async function reconstructHtmlWithAi(
  title: string,
  extract: PdfExtract
): Promise<string | null> {
  if (!isDocumentAiConfigured()) return null;

  const assets = extract.images.map((img) => ({
    id: img.id,
    dataUri: `data:${img.mime};base64,${img.data.toString("base64")}`,
  }));

  const catalog = extract.images
    .map(
      (img) =>
        `- asset:${img.id} (page ${img.page}${
          img.width && img.height ? `, ${img.width}×${img.height}` : ""
        })`
    )
    .join("\n");

  const pageText = extract.pages
    .map((p, i) => `--- PAGE ${i + 1} ---\n${p.trim()}`)
    .join("\n\n");

  const linkList =
    extract.links.length > 0 ? extract.links.join("\n") : "(none extracted)";

  const visionImages = extract.images.slice(0, 8);

  const system = `You rebuild court/program documents as accessible HTML for screen readers and mobile.

Rules:
- Use ONLY names, phones, emails, addresses, URLs, and dates from the extracted text or visible in the provided images. Never invent contact details.
- Return HTML for the document body only (no <html>, <head>, or <body>).
- Structure: h2/h3 sections, contact people as <article class="contact"> with <h3>name/role</h3> and <p class="meta"> for phone/email/address.
- Turn phone numbers into tel: links and emails into mailto: links. Prefer full URLs from the link list over "www." fragments.
- QR codes / "scan" instructions: include the image with alt text that names the destination, AND a visible text link to that URL if it appears in the extract.
- Photos of people: use the matching asset:N src and alt with the person's name if the text identifies them. If unsure, alt="Photo from page N; add description during review."
- Images: src must be exactly asset:0, asset:1, etc. from the catalog. Do not use other URLs for images.
- Skip decorative empty boxes. Keep partner organizations as a list or cards.
- Language: English. Semantic HTML only (article, section, h2-h4, p, ul, li, a, img, figure, figcaption, table).`;

  const userText = `Document title: ${title}

Extracted hyperlinks:
${linkList}

Image catalog (use these src values):
${catalog || "(no images extracted)"}

Extracted text:
${pageText.slice(0, 24_000)}`;

  const modelId =
    process.env.DOCUMENT_AI_MODEL || "claude-sonnet-4-20250514";

  const { text } = await generateText({
    model: anthropic(modelId),
    system,
    messages: [
      {
        role: "user",
        content: [
          { type: "text", text: userText },
          ...visionImages.map((img) => ({
            type: "image" as const,
            image: img.data,
            mediaType: img.mime,
          })),
        ],
      },
    ],
    maxOutputTokens: 8_192,
  });

  const body = sanitizeCompanionHtml(stripFences(text));
  if (!body || body.length < 40) return null;
  return applyAssetSrc(body, assets);
}
