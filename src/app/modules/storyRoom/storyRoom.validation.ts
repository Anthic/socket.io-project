

import { z } from "zod";

const createStoryRoomSchema = z.object({
  body: z.object({

    title: z
      .string({ required_error: "Title is required" })
      .min(3, "Title must be at least 3 characters")
      .max(100, "Title cannot exceed 100 characters"),

  
    description: z
      .string()
      .max(500, "Description cannot exceed 500 characters")
      .optional(),

   
    maxParticipants: z
      .number()
      .min(2, "At least 2 participants required")
      .max(50, "Maximum 50 participants allowed")
      .optional(),

  
    isPublic: z.boolean().optional(),
  }),
});


const updateStoryRoomSchema = z.object({
  body: z.object({
    title: z.string().min(3).max(100).optional(),
    description: z.string().max(500).optional(),
    maxParticipants: z.number().min(2).max(50).optional(),
    isPublic: z.boolean().optional(),
   
    status: z.enum(["ACTIVE", "COMPLETED", "ARCHIVED"]).optional(),
  }),
});

export const StoryRoomValidation = {
  createStoryRoomSchema,
  updateStoryRoomSchema,
};