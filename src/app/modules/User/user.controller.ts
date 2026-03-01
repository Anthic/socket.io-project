import { Request, Response } from "express";
import httpStatus from "http-status";
import catchAsync from "../../../shared/catchAsync";
import sendResponse from "../../../shared/sendResponse";
import { UserService } from "./user.service";
import { UserStatus } from "@prisma/client";

// Create a new user
const createUser = catchAsync(async (req: Request, res: Response) => {
  const result = await UserService.createUser(req.body);
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.CREATED,
    message: "User created successfully",
    data: result,
  });
});

// Social login / create social user
const createSocialUser = catchAsync(async (req: Request, res: Response) => {
  const result = await UserService.createSocialUser(req.body);
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: "Social login successful",
    data: result,
  });
});

// Update user details
const updateUser = catchAsync(async (req: Request, res: Response) => {
  const userId = req.params.id;
  const result = await UserService.updateUser(req.body, userId);
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: "User updated successfully",
    data: result,
  });
});

// Get all users (no pagination)
const getAllUsers = catchAsync(async (_req: Request, res: Response) => {
  const users = await UserService.allUsers();
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: "Users retrieved successfully",
    data: users,
  });
});

// Update user status (Active / Deleted / etc.)
const updateStatus = catchAsync(async (req: Request, res: Response) => {
  const userId = req.params.id;
  const { status } = req.body as { status: UserStatus };
  const result = await UserService.updateStatus(userId, status);
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: "User status updated successfully",
    data: result,
  });
});

// 🔧 Normalize all user emails to lowercase (utility endpoint)
const normalizeEmails = catchAsync(async (_req: Request, res: Response) => {
  const result = await UserService.normalizeAllUserEmails();
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: "Email normalization completed",
    data: result,
  });
});

export const UserController = {
  createUser,
  createSocialUser,
  updateUser,
  getAllUsers,
  updateStatus,
  normalizeEmails,
};
