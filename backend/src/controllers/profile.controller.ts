import type { Request, Response } from "express";
import { fetchProfile } from "../services/profile.service.js";

export const getProfile = async (req: Request, res: Response) => {
  try {
    const profile = await fetchProfile(req.user!.userId);
    return res.status(200).json({
      success: true,
      message: "Profile fetched successfully",
      data: profile,
    });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: "Internal server error" });
  }
};
