export type PdfPageImage = {
  id: number;
  page: number;
  mime: "image/png";
  data: Buffer;
  width?: number;
  height?: number;
};

export type PdfExtract = {
  pages: string[];
  links: string[];
  images: PdfPageImage[];
};

function asPages(text: string | string[] | undefined): string[] {
  if (!text) return [];
  if (Array.isArray(text)) {
    return text.map((p) => (typeof p === "string" ? p : String(p ?? "")));
  }
  return [String(text)];
}

export async function extractPdfCompanion(buffer: Buffer): Promise<PdfExtract> {
  const { extractText, extractLinks, extractImages, getDocumentProxy } =
    await import("unpdf");
  const pdf = await getDocumentProxy(new Uint8Array(buffer), {
    maxImageSize: 16_777_216,
  });

  try {
    const extracted = await extractText(pdf, { mergePages: false });
    const pages = asPages(extracted.text);
    const totalPages = extracted.totalPages || pages.length || 1;

    let links: string[] = [];
    try {
      const linkResult = await extractLinks(pdf);
      links = (linkResult.links ?? []).flat().filter(Boolean);
    } catch {
      /* links optional */
    }

    const images: PdfPageImage[] = [];
    let nextId = 0;
    const maxImages = 16;

    for (let page = 1; page <= Math.min(totalPages, 12); page++) {
      if (images.length >= maxImages) break;
      try {
        const pageImages = await extractImages(pdf, page, { format: "png" });
        for (const img of pageImages) {
          if (images.length >= maxImages) break;
          const w = img.width ?? img.bounds?.width ?? 0;
          const h = img.height ?? img.bounds?.height ?? 0;
          if (w && h && (w < 24 || h < 24)) continue;
          const data = Buffer.from(img.data);
          if (data.length < 80 || data.length > 1_500_000) continue;
          images.push({
            id: nextId++,
            page,
            mime: "image/png",
            data,
            width: w || undefined,
            height: h || undefined,
          });
        }
      } catch {
        /* some pages have no extractable images */
      }
    }

    return { pages, links: Array.from(new Set(links)), images };
  } finally {
    try {
      await pdf.loadingTask.destroy();
    } catch {
      /* ignore */
    }
  }
}
