export function formatN4Usage(usage) {
  const text = String(usage || "").trim();
  if (!text || /[\r\n]/.test(text)) return text;
  return text.replace(/([.!?。][”’"」』）)]*)[ \t]+(?=\S)/g, "$1\n")
    .split("\n")
    .map((line) => /^[-•]/.test(line) ? line : `- ${line}`)
    .join("\n");
}

export function formatN4Pattern(pattern) {
  return String(pattern || "").replace(/[ \t]+\/[ \t]+(?=(?:Nhóm\s+(?:III|II)|Aい)\s*:)/g, "\n");
}
