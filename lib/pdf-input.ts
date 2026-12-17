export const MAX_UPLOAD_BYTES = 10_240_000;

export function pdfInputError(file: Pick<File, "name" | "size" | "type">): string | null {
  if (!file.name.toLowerCase().endsWith(".pdf") ||
    (file.type && file.type.toLowerCase() !== "application/pdf")) {
    return "Choose a PDF file.";
  }
  if (!file.size || file.size > MAX_UPLOAD_BYTES) {
    return "Choose a non-empty PDF up to 10.24 MB.";
  }
  return null;
}

// The web queue accepts the public Blob URLs produced by the upload step.
// The separate CLI can still consume user-selected local files.
export function isPdfBlobUrl(input: unknown): input is string {
  if (typeof input !== "string") return false;
  try {
    const url = new URL(input);
    return url.protocol === "https:" && !url.port && !url.username && !url.password &&
      /^[a-z0-9-]+\.public\.blob\.vercel-storage\.com$/.test(url.hostname) &&
      url.pathname.toLowerCase().endsWith(".pdf") && !url.search && !url.hash;
  } catch {
    return false;
  }
}
