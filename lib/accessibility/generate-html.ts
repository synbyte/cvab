import mammoth from "mammoth";

function escapeHtml(text: string) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function paragraphsToHtml(text: string, title: string) {
  const trimmed = text.trim();
  if (!trimmed) {
    return {
      html: `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"/><title>${escapeHtml(title)}</title></head><body><h1>${escapeHtml(title)}</h1><p>No extractable text was found. Please review and add content manually.</p></body></html>`,
      needsReview: true,
    };
  }
  const blocks = trimmed
    .split(/\n\s*\n/)
    .map((p) => `<p>${escapeHtml(p).replace(/\n/g, "<br/>")}</p>`)
    .join("\n");
  return {
    html: `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width, initial-scale=1"/><title>${escapeHtml(title)}</title></head><body><main><h1>${escapeHtml(title)}</h1>${blocks}</main></body></html>`,
    needsReview: false,
  };
}

export async function generateAccessibleHtml(
  buffer: Buffer,
  mimeType: string,
  title: string
): Promise<{ html: string; needsReview: boolean; notes?: string }> {
  const lower = mimeType.toLowerCase();

  if (
    lower.includes("word") ||
    lower.includes("docx") ||
    title.toLowerCase().endsWith(".docx")
  ) {
    const result = await mammoth.extractRawText({ buffer });
    const out = paragraphsToHtml(result.value, title);
    return { ...out, notes: result.messages?.length ? "DOCX conversion warnings" : undefined };
  }

  if (lower.includes("pdf") || title.toLowerCase().endsWith(".pdf")) {
    try {
      const { extractText, getDocumentProxy } = await import("unpdf");
      const pdf = await getDocumentProxy(new Uint8Array(buffer));
      const { text } = await extractText(pdf, { mergePages: true });
      const out = paragraphsToHtml(text ?? "", title);
      if (!text?.trim()) {
        return {
          html: paragraphsToHtml("", title).html,
          needsReview: true,
          notes: "PDF may be scanned; OCR not run in this build",
        };
      }
      return out;
    } catch (e) {
      return {
        html: paragraphsToHtml("", title).html,
        needsReview: true,
        notes: `PDF extract failed: ${e instanceof Error ? e.message : "unknown"}`,
      };
    }
  }

  if (lower.startsWith("image/")) {
    return {
      html: `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"/><title>${escapeHtml(title)}</title></head><body><h1>${escapeHtml(title)}</h1><p>Image — description needed. OCR not run automatically for images in this version.</p></body></html>`,
      needsReview: true,
      notes: "Image upload requires manual alt/description",
    };
  }

  return {
    html: paragraphsToHtml(buffer.toString("utf8"), title).html,
    needsReview: true,
    notes: "Unknown format; treated as plain text",
  };
}