//create Room

import httpStatus from "http-status";
import prisma from "../../../shared/prisma";
import { TCreateStoryRoom, TStoryFilter, TUpdateStoryRoom } from "./storyRoom.interface";
import ApiError from "../../../errors/ApiErrors";
import { RoomStatus } from "@prisma/client";

const createStoryRoom = async(payload : TCreateStoryRoom, creatorId : string)=>{
  const user = await prisma.user.findUnique({
    where : {id: creatorId}
  })
  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, "User not found")
  }

  //room create
  const room = await prisma.storyRoom.create({
    data: {
        title : payload.title,
        description: payload.description,
        maxParticipants: payload.maxParticipants ?? 10,
        isPublic : payload.isPublic ?? true,
        creatorId : creatorId
    },
    include : {
        creator : {
            select : {
                id: true,
                firstName : true,
                lastName : true,
                image : true
            }
        },
        _count : {
            select: {
                participants: true,
                storyLines: true
            }
        }
    }
  })
  return room
}


//get all rooms
const  getAllRooms = async(filter: TStoryFilter)=>{


    const where : any = {}

    //only show public room by default
    if (filter.isPublic !== undefined) {
        where.isPublic = filter.isPublic
    } else {
        where.isPublic = true
    }
//status filder 
if (filter.status) {
    where.status = filter.status
} else {
    where.status = RoomStatus.ACTIVE
}
//search by title
if (filter.search) {
    where.title = {
        contains : filter.search,
        mode : 'insensitive'
    }
}

const rooms = await prisma.storyRoom.findMany({
    where, 
    include : {
        creator : {
            select : {
               id : true,
               firstName : true,
               lastName : true,
               image : true
            }
        },
        _count : {
            select : {
                participants: true,
                storyLines: true
            }
        }
    },
    orderBy : {
        createdAt : 'desc'
    }
})
return rooms
}


const getRoomById = async (roomId: string) => {
  const room = await prisma.storyRoom.findUnique({
    where: { id: roomId },
    include: {
      creator: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          image: true,
        },
      },
      // Active participants গুলো দেখাও
      participants: {
        where: {
          leftAt: null, 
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
      },
      // Story lines in order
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
    throw new ApiError(httpStatus.NOT_FOUND, "Story room not found");
  }
  return room;
};


//get my rooms
const getMyRooms = async(userId : string)=>{
const rooms = await prisma.storyRoom.findMany({
    where : {creatorId : userId},
    include : {
        _count : {
            select : {
                participants: true,
                storyLines: true
            }
        }
    }
})
return rooms
}

// UPDATE ROOM

const updateRoom = async (
  roomId: string,
  payload: TUpdateStoryRoom,
  userId: string
) => {
  
  const room = await prisma.storyRoom.findUnique({
    where: { id: roomId },
  });
  if (!room) {
    throw new ApiError(httpStatus.NOT_FOUND, "Story room not found");
  }
 
  if (room.creatorId !== userId) {
    throw new ApiError(
      httpStatus.FORBIDDEN,
      "You are not authorized to update this room"
    );
  }
  const updatedRoom = await prisma.storyRoom.update({
    where: { id: roomId },
    data: { ...payload }, 
    include: {
      creator: {
        select: { id: true, firstName: true, lastName: true },
      },
    },
  });
  return updatedRoom;
};

//DELETE ROOM
const deleteRoom = async (roomId: string, userId: string, userRole: string) => {
  const room = await prisma.storyRoom.findUnique({
    where: { id: roomId },
  });
  if (!room) {
    throw new ApiError(httpStatus.NOT_FOUND, "Story room not found");
  }

  if (room.creatorId !== userId && userRole !== "ADMIN") {
    throw new ApiError(
      httpStatus.FORBIDDEN,
      "You are not authorized to delete this room"
    );
  }

  await prisma.storyRoom.delete({
    where: { id: roomId },
  });
  return { message: "Room deleted successfully" };
};
export const StoryRoomService = {
  createStoryRoom,
  getAllRooms ,
  getRoomById,
  getMyRooms,
  updateRoom,
  deleteRoom

};