import { Server, Socket } from "socket.io";

import logger from "../../utils/logger";
import { ClientToServerEvents, InterServerEvents, ServerToClientEvents, SocketData } from "../soket.types";

type TypedServer = Server<
  ClientToServerEvents,
  ServerToClientEvents,
  InterServerEvents,
  SocketData
>;

type TypedSocket = Socket<
  ClientToServerEvents,
  ServerToClientEvents,
  InterServerEvents,
  SocketData
>;

export const registerTypingHandlers = (
  io: TypedServer,
  socket: TypedSocket
) => {
  // Start Typing
  socket.on("start-typing", (data) => {
    const { roomId } = data;
    const user = socket.data.user;

    // Broadcast to others in room (not to sender)
    socket.to(roomId).emit("user-typing", {
      roomId,
      user: {
        id: user.id,
        firstName: user.email.split("@")[0], // Fallback
      },
    });

    logger.debug(`User ${user.email} started typing in room ${roomId}`);
  });

  // Stop Typing
  socket.on("stop-typing", (data) => {
    const { roomId } = data;
    const user = socket.data.user;

    // Broadcast to others in room (not to sender)
    socket.to(roomId).emit("user-stopped-typing", {
      roomId,
      user: {
        id: user.id,
        firstName: user.email.split("@")[0], // Fallback
      },
    });

    logger.debug(`User ${user.email} stopped typing in room ${roomId}`);
  });
};