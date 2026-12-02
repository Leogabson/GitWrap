import { toBlob } from "html-to-image";

/**
 * Renders a DOM node to a 3x high-DPI PNG Blob via html-to-image.
 * Excludes any element marked with `data-html2canvas-ignore="true"`.
 */
export async function exportCardToPngBlob(element: HTMLElement): Promise<Blob> {
  const blob = await toBlob(element, {
    pixelRatio: 3,
    cacheBust: true,
    filter: (node) => {
      if (node instanceof HTMLElement && node.dataset.html2canvasIgnore === "true") {
        return false;
      }
      return true;
    },
  });

  if (!blob) {
    throw new Error("Failed to render card to PNG blob.");
  }

  return blob;
}

export function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.download = filename;
  link.href = url;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function copyPngBlobToClipboard(blob: Blob): Promise<boolean> {
  if (
    typeof navigator === "undefined" ||
    !navigator.clipboard ||
    typeof navigator.clipboard.write !== "function" ||
    typeof ClipboardItem === "undefined"
  ) {
    return false;
  }

  try {
    await navigator.clipboard.write([
      new ClipboardItem({
        "image/png": blob,
      }),
    ]);
    return true;
  } catch {
    return false;
  }
}
