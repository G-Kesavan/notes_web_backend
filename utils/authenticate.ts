import jwt from "jsonwebtoken";

export async function authenticate(req: Request) {
  const authHeader = req.headers.get("authorization");
  const token = authHeader?.split(" ")[1];

  if (!token) {
    return {
      error: true,
      status: 401,
      message: "Token missing",
    };
  }

  try {
    const user = jwt.verify(
      token,
      process.env.ACCESS_TOKEN_SECRET as string
    );

    return {
      error: false,
      user,
    };
  } catch (error) {
    return {
      error: true,
      status: 403,
      message: error instanceof Error ? error.message : "Invalid token",
    };
  }
}


