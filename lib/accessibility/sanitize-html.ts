import * as cheerio from "cheerio";

const ALLOWED_TAGS = new Set([
  "article",
  "section",
  "header",
  "footer",
  "nav",
  "h1",
  "h2",
  "h3",
  "h4",
  "p",
  "ul",
  "ol",
  "li",
  "a",
  "img",
  "figure",
  "figcaption",
  "table",
  "thead",
  "tbody",
  "tr",
  "th",
  "td",
  "strong",
  "em",
  "b",
  "i",
  "br",
  "span",
  "div",
  "address",
  "small",
  "blockquote",
]);

const ALLOWED_ATTR: Record<string, Set<string>> = {
  a: new Set(["href", "rel", "target"]),
  img: new Set(["src", "alt", "width", "height"]),
  td: new Set(["colspan", "rowspan"]),
  th: new Set(["colspan", "rowspan", "scope"]),
  "*": new Set(["class", "id"]),
};

function isSafeUrl(url: string) {
  const trimmed = url.trim();
  if (trimmed.startsWith("asset:")) return true;
  if (trimmed.startsWith("data:image/")) return true;
  if (trimmed.startsWith("mailto:")) return true;
  if (trimmed.startsWith("tel:")) return true;
  if (trimmed.startsWith("https://") || trimmed.startsWith("http://")) return true;
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return true;
  return false;
}

export function sanitizeCompanionHtml(raw: string): string {
  const $ = cheerio.load(raw);

  $("script, style, iframe, object, embed, link, meta").remove();

  $("*").each((_, el) => {
    const tag = (el as { tagName?: string }).tagName?.toLowerCase();
    if (!tag) return;
    if (!ALLOWED_TAGS.has(tag) && tag !== "body" && tag !== "html" && tag !== "head") {
      $(el).replaceWith($(el).html() ?? "");
      return;
    }
    const attribs = (el as { attribs?: Record<string, string> }).attribs ?? {};
    for (const attr of Object.keys(attribs)) {
      const lower = attr.toLowerCase();
      if (lower.startsWith("on") || lower === "style") {
        $(el).removeAttr(attr);
        continue;
      }
      const allowed =
        ALLOWED_ATTR[tag]?.has(lower) || ALLOWED_ATTR["*"].has(lower);
      if (!allowed) {
        $(el).removeAttr(attr);
        continue;
      }
      if ((lower === "href" || lower === "src") && attribs[attr] && !isSafeUrl(attribs[attr])) {
        $(el).removeAttr(attr);
      }
    }
  });

  const body = $("body").length ? $("body").html() : $.root().html();
  return (body ?? "").trim();
}

export function applyAssetSrc(
  html: string,
  assets: { id: number; dataUri: string }[]
) {
  let out = html;
  for (const asset of assets) {
    const needle = `asset:${asset.id}`;
    out = out.split(`src="asset://${asset.id}"`).join(`src="${asset.dataUri}"`);
    out = out.split(`src='asset://${asset.id}'`).join(`src="${asset.dataUri}"`);
    out = out.split(`src="${needle}"`).join(`src="${asset.dataUri}"`);
    out = out.split(`src='${needle}'`).join(`src="${asset.dataUri}"`);
    out = out.split(needle).join(asset.dataUri);
  }
  return out;
}
