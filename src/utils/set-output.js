import { cardSize, cardsPerPage, printSlot, sheet } from './print-layout.js';

// PNG 本身已压缩。以存储模式逐张写入并交给 Blob，避免再压缩和整包拷贝。
export async function makeZip(items) {
  const { Zip, ZipPassThrough } = await import('fflate');
  const parts = [];
  const archive = new Zip((error, chunk) => {
    if (error) throw error;
    parts.push(new Blob([chunk]));
  });
  for await (const { index, name, image } of items) {
    const number = String(index + 1).padStart(3, '0');
    const safe = Array.from(name.replace(/[\\/:*?"<>|]/g, '-')).slice(0, 64).join('');
    const entry = new ZipPassThrough(`${number}-${safe}.png`);
    archive.add(entry);
    entry.push(new Uint8Array(await image.arrayBuffer()), true);
  }
  archive.end();
  return new Blob(parts, { type: 'application/zip' });
}

// PDF 使用磅，左下角为原点。卡片使用原始画布分辨率，约为 600 dpi。
const pt = mm => mm * 72 / 25.4;
const point = (x, y) => ({ x: pt(x), y: pt(sheet.height - y) });
export async function makePdf(items, title, cropMarks) {
  const { PDFDocument } = await import('pdf-lib');
  const pdf = await PDFDocument.create();
  pdf.setTitle(title);
  let page;
  for await (const { index, image } of items) {
    if (index % cardsPerPage === 0) page = pdf.addPage([pt(sheet.width), pt(sheet.height)]);
    const { x, y, marks } = printSlot(index, cropMarks);
    const jpg = await pdf.embedJpg(await image.arrayBuffer());
    page.drawImage(jpg, {
      ...point(x, y + cardSize.height), width: pt(cardSize.width), height: pt(cardSize.height),
    });
    for (const [x1, y1, x2, y2] of marks) {
      page.drawLine({ start: point(x1, y1), end: point(x2, y2), thickness: pt(0.15) });
    }
  }
  return new Blob([await pdf.save()], { type: 'application/pdf' });
}

// 独立打印文档不带工作台布局和样式，也不依赖浏览器内置 PDF 阅读器。
async function printCards(items, title, cropMarks) {
  const frame = document.createElement('iframe');
  frame.style.cssText = 'position:fixed;left:-200vw;top:0;width:210mm;height:297mm;border:0';
  frame.setAttribute('aria-hidden', 'true');
  frame.tabIndex = -1;
  document.body.appendChild(frame);
  const urls = [];
  const release = () => {
    frame.remove();
    urls.forEach(url => URL.revokeObjectURL(url));
  };
  try {
    const doc = frame.contentDocument;
    doc.title = title;
    const style = doc.createElement('style');
    style.textContent = `
      @page { size: A4 portrait; margin: 0; }
      body { margin: 0; }
      section { position: relative; width: ${sheet.width}mm; height: ${sheet.height}mm; break-inside: avoid; }
      section + section { break-before: page; }
      img { position: absolute; width: ${cardSize.width}mm; height: ${cardSize.height}mm; }
      i { position: absolute; border: 0 solid black; }
    `;
    doc.head.appendChild(style);
    let page;
    for await (const { index, image } of items) {
      if (index % cardsPerPage === 0) {
        page = doc.createElement('section');
        doc.body.appendChild(page);
      }
      const { x, y, marks } = printSlot(index, cropMarks);
      const img = doc.createElement('img');
      img.style.left = x + 'mm';
      img.style.top = y + 'mm';
      const url = URL.createObjectURL(image);
      urls.push(url);
      img.src = url;
      page.appendChild(img);
      await img.decode();
      for (const [x1, y1, x2, y2] of marks) {
        const mark = doc.createElement('i');
        Object.assign(mark.style, {
          left: Math.min(x1, x2) + 'mm', top: Math.min(y1, y2) + 'mm',
          width: Math.abs(x2 - x1) + 'mm', height: Math.abs(y2 - y1) + 'mm',
          borderLeftWidth: x1 === x2 ? '0.15mm' : '0',
          borderTopWidth: y1 === y2 ? '0.15mm' : '0',
        });
        page.appendChild(mark);
      }
    }
    const timer = setTimeout(release, 300000);
    frame.contentWindow.addEventListener('afterprint', () => {
      clearTimeout(timer);
      setTimeout(release, 0);
    }, { once: true });
    frame.contentWindow.print();
  } catch (error) {
    release();
    throw error;
  }
}

export async function outputCards({ format, cropMarks }, items, title) {
  if (format === 'print') return printCards(items, title, cropMarks);
  if (format !== 'zip' && format !== 'pdf') throw new TypeError('Unsupported output format');
  const blob = format === 'zip' ? await makeZip(items) : await makePdf(items, title, cropMarks);
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `${title}.${format}`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
}
