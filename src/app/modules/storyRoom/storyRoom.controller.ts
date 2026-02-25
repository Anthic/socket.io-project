import { Request, Response } from "express";
import { RoomStatus } from "@prisma/client";
import catchAsync from "../../../shared/catchAsync";
import { StoryRoomService } from "./storyRoom.service";
import sendResponse from "../../../shared/sendResponse";
import httpStatus from "http-status";

//create room 
const createStoryRoom = catchAsync(async( req: Request,res: Response)=>{
 const creatorId  = req.user?.id
 if (!creatorId) {
   sendResponse(res, {
    statusCode: httpStatus.UNAUTHORIZED,
    success: false,
    message: "Unauthorized: user not authenticated",
    data: null,
  });
  return;
 }

 const payload = req.body
 const result = await StoryRoomService.createStoryRoom(payload, creatorId)
   sendResponse(res, {
    statusCode: httpStatus.CREATED, 
    success: true,
    message: "Story room created successfully",
    data: result,
  });
})

const getAllRooms = catchAsync(async(req : Request, res: Response)=>{
    const filter = {
        status : req.query.status as RoomStatus | undefined,
        isPublic : req.query.isPublic === "true"? true : 
        req.query.isPublic === "false"? false : undefined,
        search : req.query.search as string
    }

    const result = await StoryRoomService.getAllRooms(filter)
      sendResponse(res, {
    statusCode: httpStatus.OK, 
    success: true,
    message: "Story rooms retrieved successfully",
    data: result,
  });
})

//get story-room by id 

const getRoomById = catchAsync(async(req : Request, res : Response)=>{
const {id} = req.params
const result = await StoryRoomService.getRoomById(id)

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Story room retrieved successfully",
    data: result,
  });
})

//get my rooms
const getMyRooms = catchAsync(async (req: Request, res: Response) => {
  const userId = req.user.id;
  const result = await StoryRoomService.getMyRooms(userId);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "My story rooms retrieved successfully",
    data: result,
  });
});
// PATCH /story-rooms/:id
const updateRoom = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const userId = req.user.id;
  const payload = req.body;
  const result = await StoryRoomService.updateRoom(id, payload, userId);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Story room updated successfully",
    data: result,
  });
});
// DELETE /story-rooms/:id
const deleteRoom = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const userId = req.user.id;
  const userRole = req.user.role;
  const result = await StoryRoomService.deleteRoom(id, userId, userRole);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Story room deleted successfully",
    data: result,
  });
});
export const StoryRoomController = {
  createStoryRoom,
  getAllRooms,
  getRoomById,
  getMyRooms,
  updateRoom,
  deleteRoom
};