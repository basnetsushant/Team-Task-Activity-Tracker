import type { Request, Response } from "express";
import { loginSchema, registerSchema } from "../validators/auth.validator.js";
import {
  logoutUser,
  registerUser,
  signInUser,
} from "../services/auth.service.js";

export const register = async (req: Request, res: Response) => {
  try {
    const { success, error, data } = registerSchema.safeParse(req.body);

    if (!success) {
      res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: error.flatten().fieldErrors,
      });
      return;
    }

    const user = await registerUser(data);

    res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: user,
    });
  } catch (err) {
    if (err instanceof Error && err.message === "EMAIL_TAKEN") {
      res.status(409).json({
        success: false,
        message: "An account with this email already exists",
      });
      return;
    }

    console.error("Register error:", err);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { success, data, error } = loginSchema.safeParse(req.body);

    if (!success) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: error.flatten().fieldErrors,
      });
    }

    const token = await signInUser(data);

    res.status(200).json({
      success: true,
      message: "User Logged in successfully",
      data: { token },
    });
  } catch (err) {
    if (err instanceof Error && err.message === "Invalid_Credentials") {
      res.status(401).json({
        success: false,
        message: "Invalid credentials",
      });
      return;
    }

    console.error("Login error:", err);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// POST /api/auth/logout
// Protected route — requires valid JWT
// Blacklists the token in Redis so it can't be reused
export const logout = async (req: Request, res: Response) => {
  try {
    // Extract token from Authorization header (same as middleware)
    const token = req.headers.authorization?.split(" ")[1];

    if (token) {
      await logoutUser(token);
    }

    res.status(200).json({
      success: true,
      message: "Logged out successfully",
    });
  } catch (err) {
    console.error("Logout error:", err);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};
