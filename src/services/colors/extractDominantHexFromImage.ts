export function extractDominantHexFromImage(dataUrl: string): Promise<string> {
  return new Promise(function (resolve) {
    const img = new Image();
    img.crossOrigin = 'anonymous';

    img.onload = function () {
      try {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve('#C8B39A');
          return;
        }

        canvas.width = 24;
        canvas.height = 24;
        ctx.drawImage(img, 0, 0, 24, 24);
        const pixels = ctx.getImageData(0, 0, 24, 24).data;

        let red = 0;
        let green = 0;
        let blue = 0;
        let total = 0;

        for (let i = 0; i < pixels.length; i = i + 4) {
          const alpha = pixels[i + 3];
          if (alpha < 120) continue;
          if (pixels[i] > 242 && pixels[i + 1] > 242 && pixels[i + 2] > 242) continue;
          red = red + pixels[i];
          green = green + pixels[i + 1];
          blue = blue + pixels[i + 2];
          total = total + 1;
        }

        if (total === 0) {
          resolve('#C8B39A');
          return;
        }

        const rHex = Math.round(red / total).toString(16).padStart(2, '0');
        const gHex = Math.round(green / total).toString(16).padStart(2, '0');
        const bHex = Math.round(blue / total).toString(16).padStart(2, '0');
        resolve(`#${rHex}${gHex}${bHex}`.toUpperCase());
      } catch {
        resolve('#C8B39A');
      }
    };

    img.onerror = function () {
      resolve('#C8B39A');
    };

    img.src = dataUrl;
  });
}

