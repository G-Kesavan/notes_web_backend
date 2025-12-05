import { login } from "@/controllers/userController";

export async function POST(req: Request,) {
  const data = await login(req);
  return Response.json(data);
}
