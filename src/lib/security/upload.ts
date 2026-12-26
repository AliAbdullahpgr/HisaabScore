const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "application/pdf",
]);

export const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;
const MAX_DATA_URI_CHARS = Math.ceil(MAX_UPLOAD_BYTES * 1.4) + 128;

export type ValidatedUpload = {
  mimeType: string;
  base64Data: string;
  byteLength: number;
};

export function validateDocumentDataUri(dataUri: unknown): ValidatedUpload {
  if (typeof dataUri !== "string" || dataUri.length === 0) {
    throw new Error("INVALID_UPLOAD");
  }

  if (dataUri.length > MAX_DATA_URI_CHARS) {
    throw new Error("UPLOAD_TOO_LARGE");
  }

  const matches = dataUri.match(
    /^data:([a-zA-Z0-9.+/-]+);base64,([A-Za-z0-9+/=\s]+)$/
  );
  if (!matches) {
    throw new Error("INVALID_UPLOAD");
  }

  const mimeType = matches[1].toLowerCase();
  if (!ALLOWED_MIME_TYPES.has(mimeType)) {
    throw new Error("UNSUPPORTED_MEDIA_TYPE");
  }

  const base64Data = matches[2].replace(/\s/g, "");
  const padding = base64Data.endsWith("==")
    ? 2
    : base64Data.endsWith("=")
      ? 1
      : 0;
  const byteLength = Math.floor((base64Data.length * 3) / 4) - padding;

  if (byteLength <= 0) {
    throw new Error("INVALID_UPLOAD");
  }
  if (byteLength > MAX_UPLOAD_BYTES) {
    throw new Error("UPLOAD_TOO_LARGE");
  }

  return { mimeType, base64Data, byteLength };
}
