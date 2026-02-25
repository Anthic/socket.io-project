import { RoomStatus } from "@prisma/client"

export type TCreateStoryRoom = {
    title : string
    description : string
    maxParticipants : number
    isPublic : boolean

}

export type TUpdateStoryRoom = Partial<{
  title: string;
  description: string;
  maxParticipants: number;
  isPublic: boolean;
  status: RoomStatus;    
}>;

export type TStoryFilter= {
    status?: RoomStatus
    isPublic?: boolean
    search ? : string  //title diye khujbe

}