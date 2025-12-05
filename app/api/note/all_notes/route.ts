import { allNotes } from "@/controllers/noteController";
import { authenticate } from "@/utils/authenticate";

export async function GET(req: Request) {
  const auth = await authenticate(req);

  if (auth.error) {
    return Response.json(
      { error: true, message: auth.message },
      { status: auth.status }
    );
  }

  const user = auth.user as { id: string };
  const userId = user.id;
  const data = await allNotes(userId);
  return Response.json(data);
}
