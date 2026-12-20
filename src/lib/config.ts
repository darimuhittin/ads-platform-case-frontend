/** Base URL of the ads-platform backend, e.g. http://localhost:8000 */
export const API_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ??
  "http://localhost:8000";
