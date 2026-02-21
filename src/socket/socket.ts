import { Server as HTTPServer } from "http";
import { Server, Socket } from "socket.io";
import { corsOptions } from "../app";
import {
  ClientToServerEvents,
  InterServerEvents,
  ServerToClientEvents,
  SocketData,
} from "./soket.types";
import { socketAuth } from "../app/middlewares/socketAuth";
import logger from "../utils/logger";
import { registerRoomHandlers } from "./handlers/roomHandler";
import { registerStoryHandlers } from "./handlers/storyHandler";
import { registerTypingHandlers } from "./handlers/typingHandler";

let io: Server<
  ClientToServerEvents,
  ServerToClientEvents,
  InterServerEvents,
  SocketData
>;

export const initializeSocket = (server: HTTPServer) => {
  io = new Server(server, {
    cors: {
      origin: corsOptions.origin,
      credentials: corsOptions.credentials,
      methods: corsOptions.methods,
    },
    pingTimeout: 60000,
    pingInterval: 25000,
  });
  //Apply authentication middleware
  io.use(socketAuth);

  //handle connection
  io.on("connection", (socket: Socket) => {
    const user = socket.data.user;
    logger.info(` User connected: ${user.email} (Socket ID: ${socket.id})`);
    //socket initalize
    registerRoomHandlers(io, socket);
    registerStoryHandlers(io, socket);
    registerTypingHandlers(io, socket);
    socket.on("disconnect", (reason) => {
      logger.info(
        ` User disconnected: ${user.email} (Socket ID: ${socket.id}) - Reason: ${reason}`,
      );

      // Leave all rooms on disconnect
      if (socket.data.currentRoom) {
        socket.leave(socket.data.currentRoom);
        io.to(socket.data.currentRoom).emit("user-left-room", {
          roomId: socket.data.currentRoom,
          userId: user.id,
          userName: user.email,
        });
      }
    });

    // Handle errors
    socket.on("error", (error) => {
      logger.error(`Socket error for user ${user.email}:`, error);
    });
  });

  logger.info(" Socket.io initialized with JWT authentication");
  return io;
};

export const getIO = () => {
  if (!io) {
    throw new Error("Socket.io not initialized");
  }
  return io;
};
