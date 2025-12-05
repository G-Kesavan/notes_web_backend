import { editPin } from "@/controllers/noteController";
import { authenticate } from "@/utils/authenticate";

export async function PUT(req: Request) {
  const auth = await authenticate(req);

  if (auth.error) {
    return Response.json(
      { error: true, message: auth.message },
      { status: auth.status }
    );
  }

  const { searchParams } = new URL(req.url);
  const noteId = searchParams.get("noteId");

  if (!noteId) {
    return Response.json(
      { error: true, message: "noteId missing in query" },
      { status: 400 }
    );
  }

  const user = auth.user as { id: string };
  const userId = user.id;
  const data = await editPin(req, noteId, userId);
  return Response.json(data);
}
