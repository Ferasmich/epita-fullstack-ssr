import "server-only";

export function jsonError(status: number, error: string, fields?: Record<string, string>) {
  return Response.json(fields ? { error, fields } : { error }, { status });
}
export async function readJson(request: Request): Promise<
  { ok: true; body: unknown } | { ok: false; response: Response }
> {
  try {
    return { ok: true, body: await request.json() };
  } catch {
    return { ok: false, response: jsonError(400, "The body must be valid JSON") };
  }
}
export function serverError(error: unknown) {
  console.error(error);
  return jsonError(500, "Something went wrong on the server");
}
export function methodNotAllowed(allow: string) {
  return Response.json({ error: "Method not allowed" }, { status: 405, headers: { Allow: allow } });
}
