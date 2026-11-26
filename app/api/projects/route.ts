import { getProjects } from "@/lib/projects";
import { jsonError, methodNotAllowed, serverError } from "@/lib/http";

export async function GET(request: Request) {
  const values = new URL(request.url).searchParams.getAll("technology");
  const technology = values[0]?.trim();
  if (values.length > 1 || (technology !== undefined && (!technology || technology.length > 50))) {
    return jsonError(400, "technology must be one non-empty value of at most 50 characters");
  }
  try {
    const projects = await getProjects();
    return Response.json(technology ? projects.filter((project) =>
      project.technologies.split(",").some((value) => value.trim().toLowerCase() === technology.toLowerCase())
    ) : projects);
  } catch (error) {
    return serverError(error);
  }
}
const unsupported = () => methodNotAllowed("GET, HEAD, OPTIONS");
export { unsupported as POST, unsupported as PUT, unsupported as PATCH, unsupported as DELETE };

export function OPTIONS() {
  return new Response(null, { status: 204, headers: { Allow: "GET, HEAD, OPTIONS" } });
}
