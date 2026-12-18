export function readImageFileAsDataUrl(file: File): Promise<string> {
  return new Promise(function (resolve, reject) {
    const reader = new FileReader();
    reader.onload = function () {
      resolve(String(reader.result));
    };
    reader.onerror = function () {
      reject(new Error('Impossible de lire le fichier image.'));
    };
    reader.readAsDataURL(file);
  });
}

