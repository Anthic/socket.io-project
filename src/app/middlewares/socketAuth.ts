import { Socket } from "socket.io";
import logger from "../../utils/logger";
import { jwtHelpers } from "../../utils/jwtHelpers";
import config from "../../config";
import { Secret } from "jsonwebtoken";
import prisma from "../../shared/prisma";

export interface AuthenticatedSocket extends Socket {
  data: {
    user: {
      id: string;
      email: string;
      role: string;
    };
  };
}

export const socketAuth = async (
  socket: Socket,
  next: (err?: Error) => void,
) => {
  try {
    const token =
      socket.handshake.auth.token || (socket.handshake.query.token as string);

    if (!token) {
      logger.error("Socket authentication failed: No token provided");
      return next(new Error("Authentication error: No token provided"));
    }

    //verify token token
    const verified = jwtHelpers.verifyToken(
      token,
      config.jwt.jwt_secret as Secret,
    );

    if (!verified) {
      logger.error("Socket authentication failed: Invalid token");
      return next(new Error("Authentication error: Invalid token"));
    }

    //if user exsits in databased
    const user = await prisma.user.findUnique({
      where: {
        email: verified.email,
      },
    });

    if (!user) {
      logger.error("Socket authentication failed: User not found");
      return next(new Error("Authentication error: User not found"));
    }

    if (user.accessToken !== token) {
      logger.error("Socket authentication failed: Token mismatch");
      return next(new Error("Authentication error: Invalid token"));
    }
    // Check user status
    if (user.status !== "ACTIVE") {
      logger.error(
        `Socket authentication failed: User status is ${user.status}`,
      );
      return next(
        new Error("Authentication error: User account is not active"),
      );
    }

    //attach user data to socket
    socket.data.user = {
      id: user.id,
      email: user.email,
      role: user.role,
    };
    logger.info(`Socket authenticated for user: ${user.email} (${socket.id})`);
    next();
  } catch (error) {
    logger.error("Socket authentication error:", error);
    next(new Error("Authentication error: Invalid token"));
  }
};
