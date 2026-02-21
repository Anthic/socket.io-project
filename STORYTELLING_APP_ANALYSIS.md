# 🎯 Real-Time Collaborative Storytelling App - Technical Analysis

## 📋 Project Requirements

- Users can join shared "story rooms"
- Real-time line-by-line collaborative story writing
- WebSocket/Socket.io for instant updates
- AI/Logic for random events in stories
- User authentication and room management

---

## ✅ KEEP - Existing Code You Need

### 1️⃣ **Core Authentication System** ✅ MUST KEEP

**Location:** `src/app/modules/Auth/`, `src/app/middlewares/auth.ts`

**Why:** আপনার storytelling app এ users দের authenticate করা লাগবে

**কি কি থাকবে:**

- ✅ User registration/login (auth.service.ts)
- ✅ JWT token management (accessToken, refreshToken)
- ✅ OTP-based email verification
- ✅ Auth middleware (role-based access control)
- ✅ Password hashing (passwordHelpers.ts)

**Keep করুন:**

```
✅ src/app/modules/Auth/*
✅ src/app/middlewares/auth.ts
✅ src/utils/jwtHelpers.ts
✅ src/utils/passwordHelpers.ts
```

---

### 2️⃣ **User Management** ✅ MUST KEEP

**Location:** `src/app/modules/User/`

**Why:** Story rooms এ users track করা লাগবে

**Keep করুন:**

```
✅ src/app/modules/User/*
✅ User model (Prisma schema)
```

**Modify প্রয়োজন:**

- User profile এ `bio`, `storiesWritten`, `totalContributions` add করুন

---

### 3️⃣ **Database & Prisma Setup** ✅ MUST KEEP

**Location:** `prisma/schema.prisma`, `src/app/db/db.ts`, `src/shared/prisma.ts`

**Why:** Stories, rooms, contributions store করার জন্য

**Keep করুন:**

```
✅ prisma/schema.prisma
✅ src/app/db/db.ts
✅ src/shared/prisma.ts
```

---

### 4️⃣ **Core Express Setup** ✅ MUST KEEP

**Location:** `src/app.ts`, `src/server.ts`

**Why:** REST API + WebSocket integration এর জন্য base setup

**Keep করুন:**

```
✅ src/app.ts (with modifications for Socket.io)
✅ src/server.ts (will need Socket.io integration)
✅ CORS configuration
✅ Body parser, cookie parser
✅ Error handling middleware
```

---

### 5️⃣ **Middleware & Error Handling** ✅ MUST KEEP

**Location:** `src/app/middlewares/`, `src/errors/`

**Keep করুন:**

```
✅ src/app/middlewares/globalErrorHandler.ts
✅ src/app/middlewares/validateRequest.ts
✅ src/errors/* (all error handlers)
```

---

### 6️⃣ **Utility Functions** ✅ MUST KEEP

**Location:** `src/utils/`, `src/shared/`

**Keep করুন:**

```
✅ src/utils/logger.ts (for debugging WebSocket events)
✅ src/shared/catchAsync.ts
✅ src/shared/sendResponse.ts
✅ src/config/index.ts
```

---

### 7️⃣ **Email System** ✅ KEEP (Optional but useful)

**Location:** `src/helpars/emailSender/`, `src/emails/`

**Why:** Story completion notification, invitation emails এর জন্য

**Keep করুন:**

```
✅ src/helpars/emailSender/*
✅ src/emails/otpEmail.ts
```

---

## ❌ REMOVE - Unnecessary Code

### 1️⃣ **Payment Module** ❌ DELETE

**Location:** `src/app/modules/Payment/`

**কেন:** Storytelling app এ payment integration এর দরকার নেই (future feature হতে পারে)

**Remove করুন:**

```
❌ src/app/modules/Payment/*
❌ src/helpars/stripe/*
❌ Stripe config from config/index.ts
❌ PayPal config from config/index.ts
```

**Dependencies remove করুন:**

```bash
npm uninstall stripe @paypal/paypal-server-sdk
```

---

### 2️⃣ **File Upload (S3 Bucket)** ❌ DELETE (For now)

**Location:** `src/helpars/file/`, `src/helpars/s3Bucket/`

**Why:** Real-time text collaboration এ initially file upload লাগবে না

**Remove করুন:**

```
❌ src/helpars/file/*
❌ src/helpars/s3Bucket/*
❌ src/interfaces/file.ts
❌ AWS config from config/index.ts
```

**Dependencies remove করুন:**

```bash
npm uninstall @aws-sdk/client-s3 multer @types/multer
```

**Note:** Later যদি image/avatar upload চান তাহলে local storage use করুন

---

### 3️⃣ **Test Module** ❌ DELETE

**Location:** `src/app/modules/Test/`

**Why:** এটা শুধু testing purpose ছিল

**Remove করুন:**

```
❌ src/app/modules/Test/*
❌ Test model from Prisma schema
```

---

### 4️⃣ **Redis Server (For now)** ❌ OPTIONAL

**Location:** `src/helpars/redisServer.ts`

**Why:** Initially Redis ছাড়াই শুরু করুন, later scaling এর জন্য add করবেন

**Remove করুন:**

```
❌ src/helpars/redisServer.ts
```

**Dependencies remove করুন:**

```bash
npm uninstall ioredis bullmq @bull-board/api @bull-board/express
```

**Note:** Production এ room caching, rate limiting এর জন্য later add করতে পারেন

---

### 5️⃣ **Unused Utilities** ❌ DELETE

**Location:** `src/utils/`, `src/helpars/`

**Remove করুন:**

```
❌ src/utils/slugify.ts (unless story URLs need slugs)
❌ src/constants/pagination.ts (REST pagination এর জন্য, WebSocket এ লাগবে না)
❌ src/utils/paginationHelper.ts
```

---

## ➕ ADD - New Features Needed

### 1️⃣ **Socket.io Setup** 🆕 MUST ADD

**New File:** `src/socket/socket.ts`

**Purpose:** Real-time bidirectional communication

**Install:**

```bash
# Already installed: socket.io socket.io-client
```

**Create:**

```typescript
// src/socket/socket.ts
import { Server as HTTPServer } from "http";
import { Server, Socket } from "socket.io";

let io: Server;

export const initializeSocket = (server: HTTPServer) => {
  io = new Server(server, {
    cors: {
      origin: ["http://localhost:3000"],
      credentials: true,
    },
  });

  io.on("connection", (socket: Socket) => {
    console.log("User connected:", socket.id);

    // Handle socket events
    socket.on("disconnect", () => {
      console.log("User disconnected:", socket.id);
    });
  });

  return io;
};

export const getIO = () => {
  if (!io) {
    throw new Error("Socket.io not initialized");
  }
  return io;
};
```

---

### 2️⃣ **Story Room Module** 🆕 MUST ADD

**New Folder:** `src/app/modules/StoryRoom/`

**Files to create:**

```
✨ src/app/modules/StoryRoom/
   ├── storyRoom.controller.ts
   ├── storyRoom.service.ts
   ├── storyRoom.routes.ts
   ├── storyRoom.validation.ts
   └── storyRoom.interface.ts
```

**Prisma Model:**

```prisma
model StoryRoom {
  id          String   @id @default(cuid())
  title       String
  description String?
  genre       String?
  maxUsers    Int      @default(10)
  isPublic    Boolean  @default(true)
  status      RoomStatus @default(ACTIVE)

  createdById String
  createdBy   User     @relation("RoomCreator", fields: [createdById], references: [id])

  participants RoomParticipant[]
  storyLines   StoryLine[]

  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  @@map("story_rooms")
}

enum RoomStatus {
  ACTIVE
  COMPLETED
  ARCHIVED
}

model RoomParticipant {
  id        String   @id @default(cuid())

  userId    String
  user      User     @relation(fields: [userId], references: [id])

  roomId    String
  room      StoryRoom @relation(fields: [roomId], references: [id], onDelete: Cascade)

  role      ParticipantRole @default(WRITER)
  joinedAt  DateTime @default(now())
  leftAt    DateTime?

  @@unique([userId, roomId])
  @@map("room_participants")
}

enum ParticipantRole {
  WRITER
  SPECTATOR
}

model StoryLine {
  id        String   @id @default(cuid())

  content   String
  lineNumber Int

  authorId  String
  author    User     @relation(fields: [authorId], references: [id])

  roomId    String
  room      StoryRoom @relation(fields: [roomId], references: [id], onDelete: Cascade)

  isAIGenerated Boolean @default(false)

  createdAt DateTime @default(now())

  @@unique([roomId, lineNumber])
  @@map("story_lines")
}
```

---

### 3️⃣ **WebSocket Event Handlers** 🆕 MUST ADD

**New Folder:** `src/socket/handlers/`

**Files:**

```
✨ src/socket/handlers/
   ├── roomHandler.ts    (join, leave room)
   ├── storyHandler.ts   (add line, edit, delete)
   └── typingHandler.ts  (typing indicators)
```

**Example - storyHandler.ts:**

```typescript
import { Socket } from "socket.io";
import prisma from "../../shared/prisma";

export const handleAddStoryLine = async (
  socket: Socket,
  data: { roomId: string; content: string; userId: string },
) => {
  try {
    const { roomId, content, userId } = data;

    // Get next line number
    const lastLine = await prisma.storyLine.findFirst({
      where: { roomId },
      orderBy: { lineNumber: "desc" },
    });

    const lineNumber = (lastLine?.lineNumber || 0) + 1;

    // Create story line
    const storyLine = await prisma.storyLine.create({
      data: {
        content,
        lineNumber,
        authorId: userId,
        roomId,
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

    // Broadcast to all users in the room
    socket.to(roomId).emit("new-story-line", storyLine);
    socket.emit("story-line-added", storyLine);
  } catch (error) {
    socket.emit("error", { message: "Failed to add story line" });
  }
};
```

---

### 4️⃣ **AI Random Event Generator** 🆕 ADD (Optional but Cool!)

**New File:** `src/ai/storyEventGenerator.ts`

**Purpose:** Random story twists inject করা

**Options:**

- **Simple:** Predefined templates থেকে random events
- **Advanced:** OpenAI API integration

**Simple Implementation:**

```typescript
// src/ai/storyEventGenerator.ts
const randomEvents = [
  "Suddenly, the lights went out...",
  "A mysterious stranger appeared at the door.",
  "Thunder crashed outside.",
  "The phone rang at midnight.",
  "A envelope slipped under the door.",
];

export const generateRandomEvent = (): string => {
  return randomEvents[Math.floor(Math.random() * randomEvents.length)];
};

export const shouldInjectEvent = (lineNumber: number): boolean => {
  // Every 10 lines, 30% chance
  return lineNumber % 10 === 0 && Math.random() < 0.3;
};
```

**For AI (OpenAI):**

```bash
npm install openai
```

---

### 5️⃣ **Socket Authentication Middleware** 🆕 MUST ADD

**New File:** `src/socket/middlewares/socketAuth.ts`

```typescript
import { Socket } from "socket.io";
import { jwtHelpers } from "../../utils/jwtHelpers";
import config from "../../config";
import { Secret } from "jsonwebtoken";

export const socketAuth = async (socket: Socket, next: Function) => {
  try {
    const token = socket.handshake.auth.token;

    if (!token) {
      return next(new Error("Authentication error"));
    }

    const verified = jwtHelpers.verifyToken(
      token,
      config.jwt.jwt_secret as Secret,
    );

    socket.data.user = verified;
    next();
  } catch (error) {
    next(new Error("Authentication error"));
  }
};
```

---

### 6️⃣ **Update User Model** 🆕 MODIFY

**Location:** `prisma/schema.prisma`

**Add to User model:**

```prisma
model User {
  // ... existing fields

  bio              String?
  storiesWritten   Int      @default(0)
  totalLines       Int      @default(0)

  // Relations
  createdRooms     StoryRoom[]      @relation("RoomCreator")
  participantRooms RoomParticipant[]
  storyLines       StoryLine[]

  // ... existing fields
}
```

---

## 📦 New Dependencies to Install

```bash
# Already have: socket.io, socket.io-client

# Optional - For AI features
npm install openai

# Optional - For rate limiting (WebSocket)
npm install express-rate-limit

# Optional - For real-time typing detection
npm install lodash @types/lodash
```

---

## 🔄 Modify Existing Files

### 1. `src/server.ts` - Add Socket.io

```typescript
import { Server } from "http";
import app from "./app";
import config from "./config";
import { initializeSocket } from "./socket/socket";

let server: Server;

function main() {
  try {
    server = app.listen(config.port, () => {
      console.log("Server is running on port", config.port);
    });

    // Initialize Socket.io 🆕
    initializeSocket(server);
    console.log("Socket.io initialized");
  } catch (error) {
    console.log(error);
  }
}

main();
```

### 2. `src/app/routes/index.ts` - Add new routes

```typescript
import { StoryRoomRoutes } from "../modules/StoryRoom/storyRoom.routes";

// Add:
router.use("/story-rooms", StoryRoomRoutes);
```

---

## 🗂️ Final Folder Structure

```
src/
├── app.ts ✅ (modify)
├── server.ts ✅ (modify for Socket.io)
├── app/
│   ├── db/
│   │   └── db.ts ✅
│   ├── middlewares/
│   │   ├── auth.ts ✅
│   │   ├── globalErrorHandler.ts ✅
│   │   └── validateRequest.ts ✅
│   ├── modules/
│   │   ├── Auth/ ✅
│   │   ├── User/ ✅
│   │   └── StoryRoom/ 🆕 (NEW)
│   │       ├── storyRoom.controller.ts
│   │       ├── storyRoom.service.ts
│   │       ├── storyRoom.routes.ts
│   │       └── storyRoom.validation.ts
│   └── routes/
│       └── index.ts ✅ (modify)
├── socket/ 🆕 (NEW)
│   ├── socket.ts
│   ├── handlers/
│   │   ├── roomHandler.ts
│   │   ├── storyHandler.ts
│   │   └── typingHandler.ts
│   └── middlewares/
│       └── socketAuth.ts
├── ai/ 🆕 (NEW - Optional)
│   └── storyEventGenerator.ts
├── config/
│   └── index.ts ✅ (remove payment configs)
├── errors/ ✅
├── emails/ ✅
├── utils/ ✅
└── shared/ ✅
```

---

## ✅ Step-by-Step Implementation Plan

### Phase 1: Cleanup (Day 1)

1. ❌ Delete Payment module
2. ❌ Delete Test module
3. ❌ Delete S3/file upload helpers
4. ❌ Delete Redis (for now)
5. ❌ Remove unused dependencies
6. ✅ Update Prisma schema (remove Test, add StoryRoom models)
7. Run: `npx prisma migrate dev --name add_story_models`

### Phase 2: Socket.io Setup (Day 1-2)

1. ✨ Create `src/socket/socket.ts`
2. ✨ Create socket auth middleware
3. ✨ Update `server.ts` to initialize Socket.io
4. ✨ Test basic connection

### Phase 3: Story Room Module (Day 2-3)

1. ✨ Create StoryRoom CRUD operations
2. ✨ Create REST API routes
3. ✨ Add validation with Zod
4. ✨ Test with Postman

### Phase 4: Real-time Features (Day 3-4)

1. ✨ Create Socket handlers (join room, leave room)
2. ✨ Implement add story line (WebSocket)
3. ✨ Implement typing indicators
4. ✨ Test with Socket.io client

### Phase 5: AI Events (Day 4-5)

1. ✨ Create simple event generator
2. ✨ Integrate with story flow
3. ✨ (Optional) Add OpenAI integration

### Phase 6: Polish & Test (Day 5-6)

1. ✅ Error handling
2. ✅ Rate limiting
3. ✅ Frontend integration testing
4. ✅ Documentation

---

## 🎯 Key Features Priority

### Must Have (MVP):

1. ✅ User authentication (already have)
2. ✅ Create/join story rooms
3. ✅ Real-time story line addition
4. ✅ See other users in room
5. ✅ Basic room management

### Should Have:

1. 🔶 Typing indicators
2. 🔶 Edit/delete own lines (within time limit)
3. 🔶 Room capacity limits
4. 🔶 Private rooms

### Nice to Have:

1. ⭐ AI random events
2. ⭐ Story export (PDF/text)
3. ⭐ Voting system for lines
4. ⭐ Story templates/genres
5. ⭐ Story completion statistics

---

## 📊 Database Migration Commands

```bash
# Remove old models and add new ones
npx prisma migrate dev --name remove_test_and_payment

# Add story models
npx prisma migrate dev --name add_story_room_models

# Generate Prisma client
npx prisma generate

# View database
npx prisma studio
```

---

## 🔥 Critical Changes Summary

| Component         | Action            | Priority    |
| ----------------- | ----------------- | ----------- |
| Auth System       | ✅ Keep           | 🔴 Critical |
| User Module       | ✅ Keep + Modify  | 🔴 Critical |
| Payment Module    | ❌ Delete         | 🟢 Low      |
| Test Module       | ❌ Delete         | 🟢 Low      |
| S3/File Upload    | ❌ Delete         | 🟡 Medium   |
| Socket.io         | 🆕 Add            | 🔴 Critical |
| Story Room Module | 🆕 Add            | 🔴 Critical |
| Socket Handlers   | 🆕 Add            | 🔴 Critical |
| AI Events         | 🆕 Add            | 🟡 Medium   |
| Redis             | ⏸️ Skip (for now) | 🟢 Low      |

---

## 🚀 Quick Start Commands

```bash
# 1. Clean up dependencies
npm uninstall stripe @paypal/paypal-server-sdk @aws-sdk/client-s3 multer ioredis bullmq

# 2. Update database
npx prisma migrate dev --name storytelling_app_setup

# 3. Start development
npm run dev

# 4. Test Socket.io (in browser console)
# const socket = io("http://localhost:8000", {
#   auth: { token: "YOUR_JWT_TOKEN" }
# });
```

---

## 📝 Notes

- আপনার `socket.io` already installed আছে ✅
- Winston logger আছে - WebSocket events log করার জন্য use করুন ✅
- Zod validation আছে - Socket events validate করার জন্য use করুন ✅
- Error handling structure আছে - reuse করুন ✅

**Happy Coding! 🚀📖✨**
