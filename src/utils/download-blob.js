export function downloadBlob(blob, name) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  // 下载可能仍在读取大文件，延后释放 URL。
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
}
