export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      return true;
    } catch {
      return false;
    }
  }
}

// Render text lines into an HD PNG via canvas (3x scale for crispness).
export function textToPng(title: string, lines: string[]): Promise<Blob | null> {
  const scale = 3;
  const w = 900;
  const lineH = 34;
  const pad = 48;
  const h = pad * 2 + 70 + lines.length * lineH;
  const canvas = document.createElement('canvas');
  canvas.width = w * scale;
  canvas.height = h * scale;
  const ctx = canvas.getContext('2d');
  if (!ctx) return Promise.resolve(null);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#050505';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#22c55e';
  ctx.fillRect(0, 0, w, 6);
  ctx.fillStyle = '#e7ffe9';
  ctx.font = 'bold 34px system-ui, sans-serif';
  ctx.textBaseline = 'top';
  ctx.fillText(title, pad, pad);
  ctx.font = '20px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(231,255,233,0.9)';
  lines.forEach((ln, i) => {
    ctx.fillText(ln.slice(0, 80), pad, pad + 70 + i * lineH);
  });
  ctx.fillStyle = 'rgba(134,239,172,0.6)';
  ctx.font = '14px system-ui, sans-serif';
  ctx.fillText('AL-ASR AI', w - 110, h - 30);
  return new Promise((res) => canvas.toBlob((b) => res(b), 'image/png'));
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

// Minimal clean PDF writer using raw PDF syntax with WinAnsi-safe text.
export function textToPdf(title: string, lines: string[]): Blob {
  const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
  // Strip non-latin chars to keep the minimal PDF font happy; keep spacing readable.
  const safe = (s: string) =>
    esc(
      s
        .replace(/[^\x20-\x7E]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 90)
    );
  const content: string[] = ['BT /F2 20 Tf 50 780 Td'];
  content.push(`(${safe(title)}) Tj`);
  content.push('/F1 11 Tf');
  content.push('14 TL');
  for (const ln of lines) {
    content.push('T*');
    content.push(`(${safe(ln) || ' '}) Tj`);
  }
  content.push('ET');
  const stream = content.join('\n');
  const objects: string[] = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>',
    `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`,
  ];
  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [];
  objects.forEach((o, i) => {
    offsets.push(pdf.length);
    pdf += `${i + 1} 0 obj\n${o}\nendobj\n`;
  });
  const xrefStart = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (const off of offsets) pdf += `${String(off).padStart(10, '0')} 00000 n \n`;
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`;
  return new Blob([pdf], { type: 'application/pdf' });
}
