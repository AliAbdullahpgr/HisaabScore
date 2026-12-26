export function delimitUntrusted(
  label: string,
  value: unknown,
  maxLength: number
): string {
  const text = String(value ?? "")
    .replace(/<<</g, "")
    .replace(/>>>/g, "")
    .slice(0, maxLength);

  return `<<<${label}>>>\n${text}\n<<<END_${label}>>>`;
}

export function clampText(value: unknown, maxLength: number): string {
  return String(value ?? "").slice(0, maxLength);
}
