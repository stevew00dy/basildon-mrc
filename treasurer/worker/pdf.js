function escapePdf(text) {
  return String(text ?? "").replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
}

export function buildPdf(title, lines) {
  const pages = [];
  let current = [`BT /F1 16 Tf 50 780 Td (${escapePdf(title)}) Tj ET`];
  let y = 750;
  for (const line of lines) {
    if (y < 50) {
      pages.push(current);
      current = [];
      y = 760;
    }
    current.push(`BT /F1 10 Tf 50 ${y} Td (${escapePdf(line)}) Tj ET`);
    y -= 16;
  }
  pages.push(current);

  const objects = [];
  const pageIds = [];
  let nextId = 3;
  const fontId = 3 + pages.length * 2;
  objects[0] = "1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj";

  for (const pageLines of pages) {
    const pageId = nextId++;
    const contentId = nextId++;
    pageIds.push(pageId);
    const stream = pageLines.join("\n");
    objects[pageId - 1] = `${pageId} 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents ${contentId} 0 R /Resources << /Font << /F1 ${fontId} 0 R >> >> >> endobj`;
    objects[contentId - 1] = `${contentId} 0 obj << /Length ${stream.length} >> stream\n${stream}\nendstream endobj`;
  }
  objects[1] = `2 0 obj << /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(" ")}] /Count ${pageIds.length} >> endobj`;
  objects[fontId - 1] = `${fontId} 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj`;

  let pdf = "%PDF-1.4\n";
  const offsets = [0];
  for (let i = 0; i < objects.length; i++) {
    offsets.push(pdf.length);
    pdf += objects[i] + "\n";
  }
  const xref = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer << /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return new TextEncoder().encode(pdf);
}

export function pdfResponse(filename, title, lines) {
  return new Response(buildPdf(title, lines), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}

export function csvResponse(filename, csv) {
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}

export function money(n) {
  return "£" + Number(n || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}