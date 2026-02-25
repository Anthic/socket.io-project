import { Router } from "express";
import auth from "../../middlewares/auth";
import { UserRole } from "@prisma/client";
import validateRequest from "../../middlewares/validateRequest";
import { StoryRoomValidation } from "./storyRoom.validation";
import { StoryRoomController } from "./storyRoom.controller";

const router = Router()



router.post( "/", auth(UserRole.USER, UserRole.ADMIN),
validateRequest(StoryRoomValidation.createStoryRoomSchema),StoryRoomController.createStoryRoom)

router.get("/", StoryRoomController.getAllRooms)
router.get(
  "/my-rooms",
  auth(UserRole.USER, UserRole.ADMIN),
  StoryRoomController.getMyRooms
);
router.get("/:id", StoryRoomController.getRoomById)
router.patch(
  "/:id",
  auth(UserRole.USER, UserRole.ADMIN),
  validateRequest(StoryRoomValidation.updateStoryRoomSchema),
  StoryRoomController.updateRoom
);

router.delete(
  "/:id",
  auth(UserRole.USER, UserRole.ADMIN),
  StoryRoomController.deleteRoom
);

export const StoryRoomRoutes = router;