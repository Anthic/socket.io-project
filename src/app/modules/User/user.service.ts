import { UserRole, UserStatus } from "@prisma/client";
import httpStatus from "http-status";
import { Secret } from "jsonwebtoken";
import config from "../../../config";
import { otpEmail } from "../../../emails/otpEmail";
import ApiError from "../../../errors/ApiErrors";
import emailSender from "../../../helpars/emailSender/emailSender";
import prisma from "../../../shared/prisma";
import { jwtHelpers } from "../../../utils/jwtHelpers";
import { hashPassword } from "../../../utils/passwordHelpers";
import { TSocialUser, TUser } from "./user.interface";

const createUser = async (payload: TUser) => {
  if (!payload?.password) {
    throw new ApiError(httpStatus.BAD_REQUEST, "Password is required");
  }

  if (payload?.password.length < 6) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      "Password must be at least 6 characters long"
    );
  }

  if (!payload.privacyPolicyAccepted) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      "You must accept the privacy policy to register"
    );
  }

  const isUser = await prisma.user.findUnique({
    where: { email: payload.email },
  });

  if (isUser) {
    throw new ApiError(httpStatus.BAD_REQUEST, "User already exists");
  }

  const hashedPassword = await hashPassword(payload.password);
  const randomOtp = Math.floor(100000 + Math.random() * 900000).toString();
  const otpExpiry = new Date(Date.now() + 5 * 60 * 1000);

  const user = await prisma.user.create({
    data: {
      firstName: payload.firstName,
      lastName: payload.lastName,
      email: payload.email,
      password: hashedPassword,
      role: UserRole.USER,
      otp: randomOtp,
      otpExpiresAt: otpExpiry,
      privacyPolicyAccepted: payload.privacyPolicyAccepted,
    },
  });

  const html = otpEmail(randomOtp);
  await emailSender("OTP", user.email, html);

  return {
    id: user.id,
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    role: user.role,
  };
};

const createSocialUser = async (payload: TSocialUser) => {
  const isUser = await prisma.user.findUnique({
    where: { email: payload.email },
  });

  if (isUser) {
    if (isUser.status === UserStatus.DELETED) {
      throw new ApiError(403, "Your account is deleted");
    }

    const accessToken = jwtHelpers.generateToken(
      { id: isUser.id, email: isUser.email, role: isUser.role },
      config.jwt.jwt_secret as Secret,
      config.jwt.expires_in as string
    );

    const refreshToken = jwtHelpers.generateToken(
      { id: isUser.id, email: isUser.email, role: isUser.role },
      config.jwt.refresh_token_secret as Secret,
      config.jwt.refresh_token_expires_in as string
    );

    await prisma.user.update({
      where: { id: isUser.id },
      data: { accessToken, refreshToken },
    });

    return { accessToken, refreshToken, user: isUser };
  }

  const nameParts = payload.name.split(" ");
  const firstName = nameParts[0];
  const lastName = nameParts.slice(1).join(" ") || undefined;

  const user = await prisma.user.create({
    data: {
      firstName,
      lastName,
      email: payload.email,
      image: payload.image,
      role: UserRole.USER,
      isVerified: true,
      provider: payload.provider,
      privacyPolicyAccepted: true,
    },
  });

  const accessToken = jwtHelpers.generateToken(
    { id: user.id, email: user.email, role: user.role },
    config.jwt.jwt_secret as Secret,
    config.jwt.expires_in as string
  );

  const refreshToken = jwtHelpers.generateToken(
    { id: user.id, email: user.email, role: user.role },
    config.jwt.refresh_token_secret as Secret,
    config.jwt.refresh_token_expires_in as string
  );

  await prisma.user.update({
    where: { id: user.id },
    data: { accessToken, refreshToken },
  });

  return { accessToken, refreshToken, user };
};

const updateUser = async (payload: Partial<TUser>, userId: string) => {
  if (!userId) {
    throw new ApiError(httpStatus.BAD_REQUEST, "User ID is required");
  }

  const updateUser = await prisma.user.update({
    where: { id: userId },
    data: { ...payload },
  });

  if (!updateUser) {
    throw new ApiError(httpStatus.NOT_FOUND, "User not found");
  }

  return updateUser;
};

const allUsers = async () => {
  const users = await prisma.user.findMany({
    where: { role: UserRole.USER, status: { not: UserStatus.DELETED } },
    select: {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
      role: true,
      image: true,
      phoneNumber: true,
      dateOfBirth: true,
      address: true,
      createdAt: true,
      updatedAt: true,
      isVerified: true,
      status: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return users;
};

const updateStatus = async (userId: string, status: UserStatus) => {
  if (!userId) {
    throw new ApiError(httpStatus.BAD_REQUEST, "User ID is required");
  }

  const user = await prisma.user.update({
    where: { id: userId },
    data: { status },
  });

  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, "User not found");
  }

  return user;
};

export const UserService = {
  createUser,
  createSocialUser,
  updateUser,
  allUsers,
  updateStatus,
};