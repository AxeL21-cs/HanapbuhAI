export default function imageToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") {
        reject(new Error("Could not process image."));
        return;
      }
      resolve({
        mime_type: file.type,
        base64: reader.result,
      });
    };
    reader.onerror = () => reject(new Error("Could not process image."));
    reader.readAsDataURL(file);
  });
}
