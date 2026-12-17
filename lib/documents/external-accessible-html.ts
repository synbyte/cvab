export function buildExternalAccessibleHtml(title: string, externalUrl: string) {
  const safeTitle = title
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
  const safeUrl = externalUrl
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;");
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1"/>
  <title>${safeTitle}</title>
</head>
<body>
  <main>
    <h1>${safeTitle}</h1>
    <p>This form is hosted on an external county site.</p>
    <p><a href="${safeUrl}">Open original file (external link)</a></p>
    <p><small>Court staff can replace this page with a fully accessible version in the admin panel.</small></p>
  </main>
</body>
</html>`;
}