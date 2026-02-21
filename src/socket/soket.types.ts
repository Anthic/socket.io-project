export interface ServerToClientEvents {
  // Story Room Events
  "room-joined": (data: RoomJoinedData) => void;
  "room-left": (data: RoomLeftData) => void;
  "user-joined-room": (data: UserJoinedData) => void;
  "user-left-room": (data: UserLeftData) => void;
  
  // Story Line Events
  "new-story-line": (data: StoryLineData) => void;
  "story-line-added": (data: StoryLineData) => void;
  "story-line-updated": (data: StoryLineData) => void;
  "story-line-deleted": (data: { lineId: string; roomId: string }) => void;
  
  // Typing Indicator
  "user-typing": (data: TypingData) => void;
  "user-stopped-typing": (data: TypingData) => void;
  
  // Room Updates
  "room-updated": (data: RoomUpdateData) => void;
  "room-status-changed": (data: RoomStatusData) => void;
  
  // AI Events
  "ai-event-triggered": (data: AIEventData) => void;
  
  // Error Events
  error: (data: { message: string; code?: string }) => void;
  
  // Notification
  notification: (data: { message: string; type: "info" | "success" | "warning" | "error" }) => void;
}

export interface ClientToServerEvents {
  // Room Events
  "join-room": (data: JoinRoomData) => void;
  "leave-room": (data: { roomId: string }) => void;
  
  // Story Events
  "add-story-line": (data: AddStoryLineData) => void;
  "update-story-line": (data: UpdateStoryLineData) => void;
  "delete-story-line": (data: { lineId: string; roomId: string }) => void;
  
  // Typing Events
  "start-typing": (data: { roomId: string }) => void;
  "stop-typing": (data: { roomId: string }) => void;
  
  // Room Management
  "update-room": (data: UpdateRoomData) => void;
  "complete-story": (data: { roomId: string }) => void;
}

export interface InterServerEvents {
  ping: () => void;
}

export interface SocketData {
  user: {
    id: string;
    email: string;
    role: string;
  };
  currentRoom?: string;
}

// Data Types
export interface RoomJoinedData {
  roomId: string;
  room: {
    id: string;
    title: string;
    description?: string;
    participants: Array<{
      id: string;
      firstName: string;
      lastName?: string;
      image?: string;
    }>;
    storyLines: Array<{
      id: string;
      content: string;
      lineNumber: number;
      author: {
        id: string;
        firstName: string;
        lastName?: string;
      };
      createdAt: Date;
    }>;
  };
}

export interface RoomLeftData {
  roomId: string;
  userId: string;
}

export interface UserJoinedData {
  roomId: string;
  user: {
    id: string;
    firstName: string;
    lastName?: string;
    image?: string;
  };
}

export interface UserLeftData {
  roomId: string;
  userId: string;
  userName: string;
}

export interface StoryLineData {
  id: string;
  content: string;
  lineNumber: number;
  roomId: string;
  author: {
    id: string;
    firstName: string;
    lastName: string | null;
    image: string | null;
  };
  isAIGenerated: boolean;
  createdAt: Date;
}

export interface JoinRoomData {
  roomId: string;
}

export interface AddStoryLineData {
  roomId: string;
  content: string;
}

export interface UpdateStoryLineData {
  lineId: string;
  roomId: string;
  content: string;
}

export interface TypingData {
  roomId: string;
  user: {
    id: string;
    firstName: string;
  };
}

export interface RoomUpdateData {
  roomId: string;
  changes: {
    title?: string;
    description?: string;
    status?: string;
  };
}

export interface RoomStatusData {
  roomId: string;
  status: "ACTIVE" | "COMPLETED" | "ARCHIVED";
}

export interface AIEventData {
  roomId: string;
  event: string;
  lineNumber: number;
}

export interface UpdateRoomData {
  roomId: string;
  title?: string;
  description?: string;
}