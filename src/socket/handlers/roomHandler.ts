import { Server, Socket } from "socket.io";
import {
  ClientToServerEvents,
  InterServerEvents,
  ServerToClientEvents,
  SocketData,
} from "../soket.types";
import logger from "../../utils/logger";
import prisma from "../../shared/prisma";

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

export const registerRoomHandlers = (io: TypedServer, socket: TypedSocket) => {
  //join room
  socket.on("join-room", async (data) => {
    try {
      const { roomId } = data;
      const userId = socket.data.user.id;
      logger.info(`User ${socket.data.user.email} joining room ${roomId}`);

      //check if room exists
      const room = await prisma.storyRoom.findUnique({
        where: { id: roomId },
        include: {
          participants: {
            include: {
              user: {
                select: {
                  id: true,
                  firstName: true,
                  lastName: true,
                  image: true,
                },
              },
            },
          },

          storyLines: {
            orderBy: { lineNumber: "asc" },
            include: {
              author: {
                select: {
                  id: true,
                  firstName: true,
                  lastName: true,
                  image: true,
                },
              },
            },
          },
        },
      });

      if (!room) {
        socket.emit("error", {
          message: "Room noi found",
          code: "ROOM_NOT_FOUND",
        });
        return;
      }

      //check if room is full
      if (room.participants.length >= (room.maxParticipants ?? 10)) {
        socket.emit("error", {
          message: "Room is full",
          code: "ROOM_FULL",
        });
        return;
      }
      //Check if user is already a participant
      let participant = room.participants.find((p) => p.userId === userId);

      if (!participant) {
        participant = await prisma.roomParticipant.create({
          data: {
            userId,
            roomId,
            role: "WRITER",
          },
          include: {
            user: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                image: true,
              },
            },
          },
        });
      }

      //join socket room
      socket.join(roomId);
      socket.data.currentRoom = roomId;

      // Notify user they joined
      socket.emit("room-joined", {
        roomId,
        room: {
          id: room.id,
          title: room.title,
          description: room.description ?? undefined,
          participants: room.participants.map((p) => ({
            id: p.user.id,
            firstName: p.user.firstName,
            lastName: p.user.lastName ?? undefined,
            image: p.user.image ?? undefined,
          })),
          storyLines: room.storyLines.map((line) => ({
            id: line.id,
            content: line.content,
            lineNumber: line.lineNumber,
            author: {
              id: line.author.id,
              firstName: line.author.firstName,
              lastName: line.author.lastName ?? undefined,
            },
            createdAt: line.createdAt,
          })),
        },
      });

      // Notify other users in room
      if (!participant) return;

      socket.to(roomId).emit("user-joined-room", {
        roomId,
        user: {
          id: participant.user.id,
          firstName: participant.user.firstName,
          lastName: participant.user.lastName ?? undefined,
          image: participant.user.image ?? undefined,
        },
      });
      logger.info(`✅ User ${socket.data.user.email} joined room ${roomId}`);
    } catch (error) {
      logger.error("Error joining room:", error);
      socket.emit("error", {
        message: error instanceof Error ? error.message : "Failed to join room",
        code: "JOIN_ROOM_ERROR",
      });
    }
  });

  //leave Room
  socket.on("leave-room", async (data) => {
    try {
      const { roomId } = data;
      const userId = socket.data.user.id;
      logger.info(`User ${socket.data.user.email} leaving room ${roomId}`);

      await prisma.roomParticipant.updateMany({
        where: {
          userId,
          roomId,
        },
        data: {
          leftAt: new Date(),
        },
      });

      // Leave socket room
      socket.leave(roomId);
      socket.data.currentRoom = undefined;

      // Notify user they left
      socket.emit("room-left", {
        roomId,
        userId,
      });

      // Notify other users
      socket.to(roomId).emit("user-left-room", {
        roomId,
        userId,
        userName: socket.data.user.email,
      });

      logger.info(`✅ User ${socket.data.user.email} left room ${roomId}`);
    } catch (error) {
      logger.error("Error leaving room:", error);
      socket.emit("error", {
        message: "Failed to leave room",
        code: "LEAVE_ROOM_ERROR",
      });
    }
  });
};
