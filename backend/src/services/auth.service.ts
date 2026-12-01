import bcrypt from "bcryptjs";
import prisma from "../config/database.js";
import type {
  LoginInput,
  RegisterInput,
} from "../validators/auth.validator.js";
import Jwt from "jsonwebtoken";
import redis from "../config/redis.js";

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

export const logoutUser = async (token: string) => {
  // Decode the token to get its expiry time
  // jwt.decode does NOT verify — we just need the exp field
  const decoded = Jwt.decode(token) as { exp?: number } | null;

  if (decoded?.exp) {
    // Calculate how many seconds remain until the token naturally expires
    // We set the Redis TTL to match so the blacklist entry auto-cleans up
    const ttl = decoded.exp - Math.floor(Date.now() / 1000);

    if (ttl > 0) {
      // Store the token in Redis under "blacklist:<token>"
      // After TTL seconds Redis automatically removes this key
      await redis.setex(`blacklist:${token}`, ttl, "1");
    }
  }
};
