import mammoth from "mammoth";

function escapeHtml(text: string) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

const PAGE_CSS = `
:root { color-scheme: light; }
body { font-family: system-ui, sans-serif; line-height: 1.5; max-width: 52rem; margin: 0 auto; padding: 1.25rem; color: #1e293b; }
h1 { font-size: 1.6rem; }
h2 { font-size: 1.2rem; margin-top: 1.75rem; }
a { color: #1d4ed8; }
.contact { border: 1px solid #e2e8f0; border-radius: 0.75rem; padding: 0.85rem 1rem; margin: 0.75rem 0; }
.contact h3 { margin: 0 0 0.35rem; font-size: 1.05rem; }
.meta { color: #475569; font-size: 0.95rem; }
ul { padding-left: 1.2rem; }
.note { background: #fff7ed; border: 1px solid #fed7aa; padding: 0.75rem 1rem; border-radius: 0.75rem; }
.grid { display: grid; gap: 1rem; grid-template-columns: repeat(auto-fill, minmax(16rem, 1fr)); }
figure { margin: 1rem 0; }
figure img, .contact img { max-width: 100%; height: auto; border-radius: 0.5rem; }
figcaption { font-size: 0.85rem; color: #475569; }
`;

function wrapDocument(title: string, body: string) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1"/>
  <title>${escapeHtml(title)}</title>
  <style>${PAGE_CSS}</style>
</head>
<body>
  <main>
    <h1>${escapeHtml(title)}</h1>
    ${body}
  </main>
</body>
</html>`;
}

function linkify(escapedLine: string) {
  let out = escapedLine;
  out = out.replace(
    /\bhttps?:\/\/[^\s<]+/gi,
    (url) => `<a href="${url}">${url}</a>`
  );
  out = out.replace(
    /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi,
    (email) => `<a href="mailto:${email}">${email}</a>`
  );
  out = out.replace(
    /\b(?:\+?1[-.\s]?)?(?:\(?\d{3}\)?[-.\s]?)\d{3}[-.\s]?\d{4}\b/g,
    (phone) => {
      const digits = phone.replace(/\D/g, "");
      const e164 = digits.length === 10 ? `+1${digits}` : `+${digits}`;
      return `<a href="tel:${e164}">${phone}</a>`;
    }
  );
  return out;
}

function isHeading(line: string) {
  const trimmed = line.trim();
  if (trimmed.length < 3 || trimmed.length > 80) return false;
  if (/@/.test(trimmed) || /\d{3}[-.\s]?\d{3}[-.\s]?\d{4}/.test(trimmed)) {
    return false;
  }
  const letters = trimmed.replace(/[^A-Za-z]/g, "");
  if (letters.length < 4) return false;
  const upper = letters.replace(/[^A-Z]/g, "").length;
  return upper / letters.length > 0.7;
}

function linesFromText(text: string) {
  return text
    .replace(/\r/g, "")
    .split("\n")
    .map((l) => l.replace(/\s+/g, " ").trim())
    .filter(Boolean);
}

function contactCardsFromLines(lines: string[]) {
  const emailRe = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i;
  const cards: { start: number; end: number }[] = [];

  lines.forEach((line, i) => {
    if (!emailRe.test(line)) return;
    const start = Math.max(0, i - 4);
    const end = i;
    cards.push({ start, end });
  });

  if (cards.length < 2) return null;

  const used = new Set<number>();
  const html: string[] = [];
  for (const card of cards) {
    const block: string[] = [];
    for (let i = card.start; i <= card.end; i++) {
      if (used.has(i)) continue;
      used.add(i);
      block.push(lines[i]);
    }
    if (!block.length) continue;
    const heading = block[0];
    const rest = block.slice(1);
    html.push(
      `<article class="contact"><h3>${linkify(escapeHtml(heading))}</h3>${rest
        .map((l) => `<p class="meta">${linkify(escapeHtml(l))}</p>`)
        .join("")}</article>`
    );
  }

  const leftovers = lines
    .map((line, i) => (!used.has(i) ? line : null))
    .filter((x): x is string => Boolean(x));

  return { cardsHtml: html.join("\n"), leftovers };
}

function pageToHtml(pageText: string, pageIndex: number, totalPages: number) {
  const lines = linesFromText(pageText);
  if (!lines.length) {
    return `<h2>Page ${pageIndex + 1}</h2><p class="note">No extractable text on this page. If this page is photos or a scan, add descriptions in Review HTML.</p>`;
  }

  const parts: string[] = [];
  if (totalPages > 1) {
    parts.push(`<h2>Page ${pageIndex + 1}</h2>`);
  }

  const emailCount = lines.filter((l) => /@/.test(l)).length;
  const looksLikePhotoRoster =
    emailCount <= 1 &&
    lines.filter((l) => l.length < 40 && !/\d{3}/.test(l)).length > 6;

  if (looksLikePhotoRoster) {
    parts.push(
      `<p class="note">This page looks like a photo grid. Names were extracted; add alt text for each photo during review.</p>`
    );
    parts.push("<ul>");
    for (const line of lines) {
      if (isHeading(line) && !/@/.test(line)) {
        parts.push(`</ul><h3>${escapeHtml(line)}</h3><ul>`);
      } else {
        parts.push(`<li>${linkify(escapeHtml(line))}</li>`);
      }
    }
    parts.push("</ul>");
    return parts.join("\n");
  }

  const grouped = contactCardsFromLines(lines);
  if (grouped) {
    const leftoverHtml = grouped.leftovers
      .map((line) =>
        isHeading(line)
          ? `<h3>${escapeHtml(line)}</h3>`
          : `<p>${linkify(escapeHtml(line))}</p>`
      )
      .join("\n");
    parts.push(leftoverHtml);
    parts.push(grouped.cardsHtml);
    return parts.join("\n");
  }

  for (const line of lines) {
    if (isHeading(line)) {
      parts.push(`<h3>${escapeHtml(line)}</h3>`);
    } else {
      parts.push(`<p>${linkify(escapeHtml(line))}</p>`);
    }
  }
  return parts.join("\n");
}

function imageFigures(images: { id: number; page: number; data: Buffer; mime: string }[]) {
  if (!images.length) return "";
  return `<h2>Images from original</h2>
<p class="note">Photos and QR codes extracted from the PDF. Add alt text during review.</p>
${images
  .map((img) => {
    const src = `data:${img.mime};base64,${img.data.toString("base64")}`;
    return `<figure><img src="${src}" alt="Image from page ${img.page}; add a description during review."/><figcaption>Page ${img.page}</figcaption></figure>`;
  })
  .join("\n")}`;
}

function structuredHtmlFromPages(
  pages: string[],
  title: string,
  images: { id: number; page: number; data: Buffer; mime: string }[] = []
) {
  const body =
    pages.map((page, i) => pageToHtml(page, i, pages.length)).join("\n") +
    imageFigures(images);
  return {
    html: wrapDocument(title, body),
    needsReview: true,
    notes:
      "Best-effort HTML from extracted text and images. Review photos, QR codes, and reading order.",
  };
}

export async function generateAccessibleHtml(
  buffer: Buffer,
  mimeType: string,
  title: string
): Promise<{ html: string; needsReview: boolean; notes?: string }> {
  const lower = mimeType.toLowerCase();
  const name = title.toLowerCase();

  if (lower.includes("word") || lower.includes("docx") || name.endsWith(".docx")) {
    const result = await mammoth.convertToHtml({ buffer });
    const body = result.value?.trim()
      ? result.value
      : "<p>No extractable text was found.</p>";
    return {
      html: wrapDocument(title, body),
      needsReview: true,
      notes: result.messages?.length
        ? "DOCX converted to HTML; review formatting."
        : "DOCX converted to HTML; review recommended.",
    };
  }

  if (lower.includes("pdf") || name.endsWith(".pdf")) {
    try {
      const { extractPdfCompanion } = await import(
        "@/lib/accessibility/pdf-extract"
      );
      const extract = await extractPdfCompanion(buffer);
      const joined = extract.pages.join("\n").trim();
      if (!joined && extract.images.length === 0) {
        return {
          html: wrapDocument(
            title,
            `<p class="note">No extractable text was found. This PDF may be scanned. Review and add content manually.</p>`
          ),
          needsReview: true,
          notes: "PDF may be scanned; OCR not run in this build",
        };
      }

      try {
        const { reconstructHtmlWithAi } = await import(
          "@/lib/accessibility/reconstruct-ai"
        );
        const aiBody = await reconstructHtmlWithAi(title, extract);
        if (aiBody) {
          return {
            html: wrapDocument(title, aiBody),
            needsReview: true,
            notes:
              "AI rebuilt this page from extracted text and images. Check names, phones, photos, and QR links before publishing.",
          };
        }
      } catch (aiError) {
        console.error("Accessible HTML AI reconstruct failed", aiError);
        const fallback = structuredHtmlFromPages(
          extract.pages,
          title,
          extract.images
        );
        const reason =
          aiError instanceof Error
            ? aiError.message.slice(0, 240)
            : "AI request failed";
        return {
          ...fallback,
          notes: `${fallback.notes} (${reason})`,
        };
      }

      return structuredHtmlFromPages(extract.pages, title, extract.images);
    } catch (e) {
      return {
        html: wrapDocument(
          title,
          `<p class="note">PDF extract failed: ${escapeHtml(
            e instanceof Error ? e.message : "unknown"
          )}</p>`
        ),
        needsReview: true,
        notes: `PDF extract failed: ${e instanceof Error ? e.message : "unknown"}`,
      };
    }
  }

  if (lower.startsWith("image/")) {
    return {
      html: wrapDocument(
        title,
        `<p class="note">Image — description needed. OCR is not run automatically for images.</p>`
      ),
      needsReview: true,
      notes: "Image upload requires manual alt/description",
    };
  }

  return {
    html: wrapDocument(
      title,
      linesFromText(buffer.toString("utf8"))
        .map((l) => `<p>${linkify(escapeHtml(l))}</p>`)
        .join("\n")
    ),
    needsReview: true,
    notes: "Unknown format; treated as plain text",
  };
}