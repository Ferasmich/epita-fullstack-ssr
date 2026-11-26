import { revalidatePath } from "next/cache";
import { createFeedback, getFeedback, parseId } from "@/lib/projects";
import { jsonError, methodNotAllowed, readJson, serverError } from "@/lib/http";
import { validateFeedback } from "@/lib/validation";

type Context = { params: Promise<{ id: string }> };
export async function GET(_request: Request, context: Context) {
  const id = parseId((await context.params).id);
  if (id === null) return jsonError(400, "The id must be a positive safe whole number");
  try {
    const feedback = await getFeedback(id);
    return feedback ? Response.json(feedback) : jsonError(404, "Project not found");
  } catch (error) {
    return serverError(error);
  }
}
export async function POST(request: Request, context: Context) {
  const id = parseId((await context.params).id);
  if (id === null) return jsonError(400, "The id must be a positive safe whole number");
  const parsed = await readJson(request);
  if (!parsed.ok) return parsed.response;
  const result = validateFeedback(parsed.body);
  if (!result.ok) return jsonError(422, "Invalid feedback", result.fields);
  try {
    const feedback = await createFeedback(id, result.data);
    if (!feedback) return jsonError(404, "Project not found");
    revalidatePath(`/projects/${id}`);
    return Response.json(feedback, { status: 201 });
  } catch (error) {
    return serverError(error);
  }
}
const unsupported = () => methodNotAllowed("GET, HEAD, OPTIONS, POST");
export { unsupported as PUT, unsupported as PATCH, unsupported as DELETE };

export function OPTIONS() {
  return new Response(null, { status: 204, headers: { Allow: "GET, HEAD, OPTIONS, POST" } });
}
