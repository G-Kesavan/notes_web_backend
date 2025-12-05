import { DBConnect } from "@/config/DBConnect";
import User from "@/models/userModel";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";

export async function register(req: Request) {
  await DBConnect();

  const { fullName, email, password } = await req.json();
  if (!fullName) {
    return {
      error: true,
      message: "Full name is required",
    };
  }
  if (!email) {
    return {
      error: true,
      message: "Full email is required",
    };
  }
  if (!password) {
    return {
      error: true,
      message: "Full password is required",
    };
  }
  const oldUser = await User.findOne({ email: email });
  if (oldUser) {
    return {
      error: true,
      message: "User alredy created account...",
    };
  }
  const hashedPassword = await bcrypt.hash(password, 10);

  const user = new User({
    fullName,
    email,
    password: hashedPassword,
  });
  await user.save();
  const accessToken = jwt.sign(
    { id: user._id },
    process.env.ACCESS_TOKEN_SECRET as string,
    {
      expiresIn: "7d",
    }
  );

  return {
    error: false,
    accessToken,
    message: "Registration Successfull",
  };
}

export async function login(req: Request) {
  await DBConnect();
  const { email, password } = await req.json();
  if (!email) {
    return { message: "email is required" };
  }

  if (!password) {
    return { message: "password is required" };
  }

  const userInfo = await User.findOne({ email: email });

  if (!userInfo) {
    return { message: "user not found" };
  }
  const isPassword = await bcrypt.compare(password, userInfo.password);

  if (userInfo.email == email && isPassword) {
    const accessToken = jwt.sign({ id: userInfo._id }, process.env.ACCESS_TOKEN_SECRET as string, {
      expiresIn: "7d",
    });
    return {
      error: false,
      accessToken,
      message: "Login Successfull",
    };
  } else {
    return {
      error: true,
      message: "Invalid Credentials",
    };
  }
}

export async function getUser(userId: string) {
  try {
    const id = userId;

    if (!id) {
      return { message: "Missing user ID in token" };
    }

    const user = await User.findById(id);

    if (!user) {
      return { message: "User not found" };
    }

    return {
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        createOn: user.createdOn,
      },
      message: "User retrieved successfully",
    };
  } catch (error) {
    return {
      error: true,
      message: error instanceof Error ? error.message : "Internal server error",
    };
  }
}
