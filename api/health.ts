export default function health(request: Request) {
  const headers = { "Cache-Control": "no-store" };
  if (request.method !== "GET" && request.method !== "HEAD") {
    return Response.json({ error: "Use GET for health checks." }, { status: 405, headers: { ...headers, Allow: "GET, HEAD" } });
  }
  if (request.method === "HEAD") return new Response(null, { headers });
  return Response.json({ status: "ok", suite: "JengaForge 2.0", aiConfigured: false }, { headers });
}
