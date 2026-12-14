let urls = new Set();
export function clearDownloads() {
  for (const u of urls) URL.revokeObjectURL(u);
  urls.clear();
}
export async function save(canvas, filename, alive) {
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!blob || !alive()) return;
  const files = [new File([blob], filename, { type: 'image/png' })];
  if (navigator.canShare?.({ files })) {
    try {
      await navigator.share({ files });
      return;
    } catch (e) {
      if (e.name === 'AbortError') return;
    }
  }
  if (!alive()) return;
  download(blob, filename);
}
export function download(blob,filename){
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  urls.add(a.href);
  a.download = filename;
  a.click();
  setTimeout(() => {
    URL.revokeObjectURL(a.href);
    urls.delete(a.href);
  }, 30000);
}
