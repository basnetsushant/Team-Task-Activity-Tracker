import type { Request, Response } from "express";
import { fetchProfile } from "../services/profile.service.js";

const handleProfileError = (error: unknown, res: Response, context: string) => {
  if (error instanceof Error && error.message === "PROFILE_NOT_FOUND") {
    return res
      .status(404)
      .json({ success: false, message: "Profile not found. Please login." });
  }

  console.error(`${context} error:`, error);
  return res
    .status(500)
    .json({ success: false, message: "Internal server error" });
};

export const getProfile = async (req: Request, res: Response) => {
  try {
    const profile = await fetchProfile(req.user!.userId);
    return res.status(200).json({
      success: true,
      message: "Profile fetched successfully",
      data: profile,
    });
  } catch (error) {
    return handleProfileError(error, res, "Get Profile");
  }
};
