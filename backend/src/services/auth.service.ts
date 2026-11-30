import bcrypt from "bcryptjs";
import prisma from "../config/database.js";
import type {
  LoginInput,
  RegisterInput,
} from "../validators/auth.validator.js";
import Jwt from "jsonwebtoken";

export async function registerUser(data: RegisterInput) {
  const { name, email, password } = data;

  const existingUser = await prisma.user.findUnique({
    where: { email },
  });

  if (existingUser) {
    throw new Error("EMAIL_TAKEN");
  }

  const password_hash = await bcrypt.hash(password, 10);

  const user = await prisma.user.create({
    data: {
      name,
      email,
      password_hash,
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      created_at: true,
    },
  });

  return user;
}

export const signInUser = async (data: LoginInput) => {
  const { email, password } = data;

  const existingUser = await prisma.user.findUnique({
    where: { email },
  });

  if (!existingUser) {
    throw new Error("Invalid_Credentials");
  }

  const passwordMatch = await bcrypt.compare(
    password,
    existingUser.password_hash,
  );

  if (!passwordMatch) {
    throw new Error("Invalid_Credentials");
  }
  const token = Jwt.sign(
    {
      userId: existingUser.id,
      email: existingUser.email,
      role: existingUser.role,
    },
    process.env.JWT_SECRET as string,
    { expiresIn: "7d" },
  );

  return token;
};
