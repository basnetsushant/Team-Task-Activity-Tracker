import type { Request, Response } from "express";
import { fetchProfile, updateProfile, changePassword } from "../services/profile.service.js";

const handleProfileError = (error: unknown, res: Response, context: string) => {
  if (error instanceof Error && error.message === "PROFILE_NOT_FOUND") {
    return res
      .status(404)
      .json({ success: false, message: "Profile not found. Please login." });
  }
  if (error instanceof Error && error.message === "EMAIL_TAKEN") {
    return res
      .status(400)
      .json({ success: false, message: "Email is already taken" });
  }
  if (error instanceof Error && error.message === "USER_NOT_FOUND") {
    return res
      .status(404)
      .json({ success: false, message: "User not found" });
  }
  if (error instanceof Error && error.message === "INVALID_PASSWORD") {
    return res
      .status(400)
      .json({ success: false, message: "Current password is incorrect" });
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

export const patchProfile = async (req: Request, res: Response) => {
  try {
    const { name, email } = req.body;

    // Validate input
    if (!name && !email) {
      return res
        .status(400)
        .json({ success: false, message: "No fields to update" });
    }

    if (name && typeof name !== "string") {
      return res
        .status(400)
        .json({ success: false, message: "Name must be a string" });
    }

    if (email && typeof email !== "string") {
      return res
        .status(400)
        .json({ success: false, message: "Email must be a string" });
    }

    const profile = await updateProfile(req.user!.userId, { name, email });
    return res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      data: profile,
    });
  } catch (error) {
    return handleProfileError(error, res, "Update Profile");
  }
};

export const changePasswordHandler = async (req: Request, res: Response) => {
  try {
    const { currentPassword, newPassword } = req.body;

    // Validate input
    if (!currentPassword || !newPassword) {
      return res
        .status(400)
        .json({
          success: false,
          message: "Current password and new password are required",
        });
    }

    if (typeof currentPassword !== "string" || typeof newPassword !== "string") {
      return res
        .status(400)
        .json({
          success: false,
          message: "Passwords must be strings",
        });
    }

    if (newPassword.length < 6) {
      return res
        .status(400)
        .json({
          success: false,
          message: "New password must be at least 6 characters",
        });
    }

    await changePassword(req.user!.userId, currentPassword, newPassword);
    return res.status(200).json({
      success: true,
      message: "Password changed successfully",
    });
  } catch (error) {
    return handleProfileError(error, res, "Change Password");
  }
};

