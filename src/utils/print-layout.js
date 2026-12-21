// 预览、PDF、浏览器打印共用的 A4 坐标系。单位为毫米，左上角为原点。
export const sheet = { width: 210, height: 297, columns: 3, rows: 3, gap: 5 };
export const cardSize = { width: 59, height: 86 };
export const cardsPerPage = sheet.columns * sheet.rows;
const left = (sheet.width - sheet.columns * cardSize.width - (sheet.columns - 1) * sheet.gap) / 2;
const top = (sheet.height - sheet.rows * cardSize.height - (sheet.rows - 1) * sheet.gap) / 2;

export function printSlot(index, cropMarks) {
  const pos = index % cardsPerPage;
  const x = left + pos % sheet.columns * (cardSize.width + sheet.gap);
  const y = top + Math.floor(pos / sheet.columns) * (cardSize.height + sheet.gap);
  const marks = [];
  if (cropMarks) {
    // 每个角向外各画两条短线，与卡面间隔 0.4mm，避免墨迹落在成品上。
    for (const dx of [-1, 1]) {
      for (const dy of [-1, 1]) {
        const cx = dx === 1 ? x + cardSize.width : x;
        const cy = dy === 1 ? y + cardSize.height : y;
        marks.push([cx + dx * 0.4, cy, cx + dx * 2.1, cy], [cx, cy + dy * 0.4, cx, cy + dy * 2.1]);
      }
    }
  }
  return { x, y, marks };
}
