export async function convertImageUrlToDataUrl(url: string): Promise<string | null> {
  try {
    const img = new Image();
    img.crossOrigin = 'anonymous';

    await new Promise<void>(function (resolve, reject) {
      img.onload = function () {
        resolve();
      };
      img.onerror = function () {
        reject(new Error('Chargement image impossible'));
      };
      img.src = url;
    });

    const maxDim = 768;
    const largestSide = Math.max(img.width || maxDim, img.height || maxDim);
    const scale = Math.min(1, maxDim / largestSide);

    const canvas = document.createElement('canvas');
    canvas.width = Math.round((img.width || maxDim) * scale);
    canvas.height = Math.round((img.height || maxDim) * scale);

    const context = canvas.getContext('2d');
    if (!context) {
      return url.startsWith('data:image') ? url : null;
    }

    context.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', 0.82);
  } catch {
    return url.startsWith('data:image') ? url : null;
  }
}

