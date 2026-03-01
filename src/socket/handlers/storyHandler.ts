import { Server, Socket } from "socket.io";

import prisma from "../../shared/prisma";
import logger from "../../utils/logger";
import {
  ClientToServerEvents,
  InterServerEvents,
  ServerToClientEvents,
  SocketData,
} from "../soket.types";
import { processAIEvent } from "../../AI/storyEventGenerator";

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

export const registerStoryHandlers = (io: TypedServer, socket: TypedSocket) => {
  // Add Story Line
  socket.on("add-story-line", async (data) => {
    try {
      const { roomId, content } = data;
      const userId = socket.data.user.id;

      if (!content || content.trim().length === 0) {
        socket.emit("error", {
          message: "Story line cannot be empty",
          code: "EMPTY_CONTENT",
        });
        return;
      }

      // Check if user is in the room
      const participant = await prisma.roomParticipant.findFirst({
        where: {
          userId,
          roomId,
          leftAt: null,
        },
      });

      if (!participant) {
        socket.emit("error", {
          message: "You are not a participant of this room",
          code: "NOT_PARTICIPANT",
        });
        return;
      }

      // Get next line number
      const lastLine = await prisma.storyLine.findFirst({
        where: { roomId },
        orderBy: { lineNumber: "desc" },
      });

      const lineNumber = (lastLine?.lineNumber || 0) + 1;

      // Create story line
      const storyLine = await prisma.storyLine.create({
        data: {
          content: content.trim(),
          lineNumber,
          authorId: userId,
          roomId,
          isAIGenerated: false,
        },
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
      });

      // Confirm to sender
      socket.emit("story-line-added", storyLine);

      // Broadcast to others in room
      socket.to(roomId).emit("new-story-line", storyLine);

      // ───────────────────────────────────────────
      // AI EVENT INJECTION
      // processAIEvent returns null (no event) or a string (plot twist)
      // Inner try-catch ensures AI failure never breaks the main flow
      // ───────────────────────────────────────────
      try {
        const aiEvent = processAIEvent(lineNumber);

        if (aiEvent) {
          // Fresh line number নাও — race condition avoid করতে
          const lastLineAfterWrite = await prisma.storyLine.findFirst({
            where: { roomId },
            orderBy: { lineNumber: "desc" },
          });
          const aiLineNumber = (lastLineAfterWrite?.lineNumber || 0) + 1;

          // AI line DB তে save করো
          await prisma.storyLine.create({
            data: {
              content: aiEvent,
              lineNumber: aiLineNumber,
              authorId: userId, // system user হিসেবে current user id
              roomId,
              isAIGenerated: true, // এই flag দিয়ে frontend AI line চিনবে
            },
          });

          // Room এর সবাইকে AI event জানাও (sender সহ)
          io.to(roomId).emit("ai-event-triggered", {
            roomId,
            event: aiEvent,
            lineNumber: aiLineNumber,
          });

          logger.info(` AI event triggered in room ${roomId}: "${aiEvent}"`);
        }
      } catch (aiError) {
        // AI error হলেও main story flow affect হবে না
        logger.error("AI event injection failed (non-critical):", aiError);
      }
      // ───────────────────────────────────────────

      logger.info(
        `✅ Story line added by ${socket.data.user.email} in room ${roomId}`,
      );
    } catch (error) {
      logger.error("Error adding story line:", error);
      socket.emit("error", {
        message:
          error instanceof Error ? error.message : "Failed to add story line",
        code: "ADD_LINE_ERROR",
      });
    }
  });

  // Update Story Line
  socket.on("update-story-line", async (data) => {
    try {
      const { lineId, roomId, content } = data;
      const userId = socket.data.user.id;

      // Find the story line
      const existingLine = await prisma.storyLine.findUnique({
        where: { id: lineId },
      });

      if (!existingLine) {
        socket.emit("error", {
          message: "Story line not found",
          code: "LINE_NOT_FOUND",
        });
        return;
      }

      // Check if user is the author
      if (existingLine.authorId !== userId) {
        socket.emit("error", {
          message: "You can only edit your own lines",
          code: "UNAUTHORIZED",
        });
        return;
      }

      // Check if line is recent (within 5 minutes)
      const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
      if (existingLine.createdAt < fiveMinutesAgo) {
        socket.emit("error", {
          message: "You can only edit lines within 5 minutes of creation",
          code: "EDIT_TIMEOUT",
        });
        return;
      }

      // Update the line
      const updatedLine = await prisma.storyLine.update({
        where: { id: lineId },
        data: { content: content.trim() },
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
      });

      // Broadcast to all in room (including sender)
      io.to(roomId).emit("story-line-updated", updatedLine);

      logger.info(
        `✅ Story line updated by ${socket.data.user.email} in room ${roomId}`,
      );
    } catch (error) {
      logger.error("Error updating story line:", error);
      socket.emit("error", {
        message: "Failed to update story line",
        code: "UPDATE_LINE_ERROR",
      });
    }
  });

  // Delete Story Line
  socket.on("delete-story-line", async (data) => {
    try {
      const { lineId, roomId } = data;
      const userId = socket.data.user.id;

      // Find the story line
      const existingLine = await prisma.storyLine.findUnique({
        where: { id: lineId },
      });

      if (!existingLine) {
        socket.emit("error", {
          message: "Story line not found",
          code: "LINE_NOT_FOUND",
        });
        return;
      }

      // Check if user is the author or admin
      const user = await prisma.user.findUnique({
        where: { id: userId },
      });

      if (existingLine.authorId !== userId && user?.role !== "ADMIN") {
        socket.emit("error", {
          message: "You can only delete your own lines",
          code: "UNAUTHORIZED",
        });
        return;
      }

      // Delete the line
      await prisma.storyLine.delete({
        where: { id: lineId },
      });

      // Broadcast to all in room
      io.to(roomId).emit("story-line-deleted", { lineId, roomId });

      logger.info(
        ` Story line deleted by ${socket.data.user.email} in room ${roomId}`,
      );
    } catch (error) {
      logger.error("Error deleting story line:", error);
      socket.emit("error", {
        message: "Failed to delete story line",
        code: "DELETE_LINE_ERROR",
      });
    }
  });
};
