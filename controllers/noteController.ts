import { DBConnect } from "@/config/DBConnect";
import Note from "@/models/noteModel";

export async function addNote(req: Request, userId: string) {
  await DBConnect();
  const { title, content, tags } = await req.json();
  const id = userId;

  if (!title) {
    return { message: "Titile is required!" };
  }

  if (!content) {
    return { message: "Content is required!" };
  }

  try {
    const note = new Note({
      title,
      content,
      tags: tags || [],
      userId: id,
    });

    await note.save();

    return {
      error: false,
      message: "Note added successfully",
    };
  } catch (error) {
    return {
      error: true,
      message: error instanceof Error ? error.message : "Internal Server Error",
    };
  }
}

export async function editNote(req: Request, noteId: string, userId: string) {
  await DBConnect();
  const { title, content, tags, isPinned } = await req.json();

  if (!title && !content && !tags) {
    return {
      error: true,
      message: "No changes provided!",
    };
  }

  try {
    const note = await Note.findOne({
      _id: noteId,
      userId: userId,
    });
    if (!note) {
      return { error: true, message: "Note not found!" };
    }
    if (title) note.title = title;
    if (content) note.content = content;
    if (tags) note.tags = tags;
    if (isPinned) note.isPinned = isPinned;

    await note.save();

    return {
      error: false,
      message: "Note updated successfully!",
    };
  } catch (error) {
    return {
      error: true,
      message: error instanceof Error ? error.message : "Internal Server Error",
    };
  }
}

export async function allNotes(userId: string) {
  await DBConnect();

  try {
    const notes = await Note.find({ userId: userId }).sort({ isPinned: -1 });

    return {
      error: false,
      notes,
      message: "All notes retrived successfully",
    };
  } catch (error) {
    return {
      error: true,
      message: error instanceof Error ? error.message : "Internal Server Error",
    };
  }
}
export async function deleteNote(noteId: string, userId: string) {
  await DBConnect();
  try {
    const note = Note.findOne({ _id: noteId, userId: userId });
    if (!note) {
      return {
        error: true,
        message: "Note not found",
      };
    }
    await Note.deleteOne({ _id: noteId, userId: userId });

    return {
      error: false,
      message: "Note is deleted successfully",
    };
  } catch (error) {
    return {
      error: true,
      message: error instanceof Error ? error.message : "Internal server error",
    };
  }
}

export async function editPin(req: Request, noteId: string, userId: string) {
  await DBConnect();
  const { isPinned } = await req.json();

  try {
    const note = await Note.findOne({
      _id: noteId,
      userId: userId,
    });
    if (!note) {
      return { error: true, message: "note not found" };
    }
    if (isPinned == true) {
      note.isPinned = true;
    } else {
      note.isPinned = false;
    }

    await note.save();

    return {
      error: false,
      message: "Pin updated",
    };
  } catch (error) {
    return {
      error: true,
      message: error instanceof Error ? error.message : "Internal server error",
    };
  }
}
