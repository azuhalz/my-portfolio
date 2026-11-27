export function getSocialDisplayValue(url: string): string {
  return url
    .replace(/^mailto:/i, "")
    .replace(/^https?:\/\//i, "")
    .replace(/^www\./i, "")
    .replace(/\/$/, "");
}

export function getSocialHref(
  value: string,
  type: "email" | "linkedin" | "github",
): string {
  const url = value.trim();

  if (!url) return "";

  if (type === "email") {
    return url.startsWith("mailto:") ? url : `mailto:${url}`;
  }

  if (/^https?:\/\//i.test(url)) {
    return url;
  }

  return `https://${url.replace(/^\/\//, "")}`;
}
