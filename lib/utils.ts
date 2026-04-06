export function formatDate(date: Date | string): string {
  const d = new Date(date);
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export function truncate(str: string, length: number): string {
  if (str.length <= length) return str;
  return str.slice(0, length).trimEnd() + "...";
}

export function apiResponse(data: unknown, status = 200) {
  return Response.json({ success: true, data }, { status });
}

export function apiError(error: string, status = 500) {
  return Response.json({ success: false, error }, { status });
}
