import { register } from "@/controllers/userController";

export async function POST(req: Request,) {
  const data = await register(req);
  return Response.json(data);
}
