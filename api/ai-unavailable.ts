export default function aiUnavailable(request: Request) {
  const headers = { "Cache-Control": "no-store" };
  if (request.method !== "POST") {
    return Response.json({ error: "Use POST for hosted AI requests." }, { status: 405, headers: { ...headers, Allow: "POST" } });
  }
  // Vercel instances do not share the standalone server's in-memory quota.
  return Response.json({ error: "Hosted AI is disabled on this preview." }, { status: 503, headers });
}
