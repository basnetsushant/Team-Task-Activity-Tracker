import prisma from "../config/database.js";
import bcrypt from "bcryptjs";

export const fetchProfile = async (id: string) => {
  const profile = await prisma.user.findUnique({
    where: {
      id,
    },
    omit: {
      password_hash: true,
    },
  });
  if (!profile) throw new Error("PROFILE_NOT_FOUND");
  return profile;
};

export const updateProfile = async (
  id: string,
  data: { name?: string; email?: string },
) => {
  // If email is being updated, check it's not already taken
  if (data.email) {
    const existingUser = await prisma.user.findUnique({
      where: { email: data.email },
    });
    if (existingUser && existingUser.id !== id) {
      throw new Error("EMAIL_TAKEN");
    }
  }

  const updatedUser = await prisma.user.update({
    where: { id },
    data: {
      ...(data.name !== undefined && { name: data.name }),
      ...(data.email !== undefined && { email: data.email }),
    },
    omit: {
      password_hash: true,
    },
  });

  return updatedUser;
};

export const changePassword = async (
  id: string,
  currentPassword: string,
  newPassword: string,
) => {
  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) throw new Error("USER_NOT_FOUND");

  // Verify current password
  const passwordMatch = await bcrypt.compare(
    currentPassword,
    user.password_hash,
  );
  if (!passwordMatch) {
    throw new Error("INVALID_PASSWORD");
  }

  // Hash new password
  const passwordHash = await bcrypt.hash(newPassword, 10);

  // Update password
  await prisma.user.update({
    where: { id },
    data: { password_hash: passwordHash },
  });
};

