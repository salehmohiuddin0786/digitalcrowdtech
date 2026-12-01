/**
 * Resolves uploaded media paths (e.g., `/uploads/img.png`) to the backend server
 * so images uploaded from the admin panel render properly on both local dev and production.
 */
export function resolveMediaUrl(url) {
  if (!url || typeof url !== "string") return "";
  const trimmed = url.trim();
  if (!trimmed) return "";

  if (
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("data:") ||
    trimmed.startsWith("blob:")
  ) {
    return trimmed;
  }

  if (trimmed.startsWith("/uploads/")) {
    let apiBase = process.env.NEXT_PUBLIC_API_URL || "";
    if (!apiBase && typeof window !== "undefined") {
      const host = window.location.hostname || "localhost";
      apiBase = host.includes("digitalcrowdtech.in")
        ? "https://api.digitalcrowdtech.in"
        : `http://${host}:5001`;
    }
    if (!apiBase) {
      apiBase = "http://localhost:5001";
    }
    return `${apiBase.replace(/\/$/, "")}${trimmed}`;
  }

  return trimmed;
}
