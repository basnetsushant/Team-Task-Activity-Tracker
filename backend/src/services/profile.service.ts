import prisma from "../config/database.js";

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
