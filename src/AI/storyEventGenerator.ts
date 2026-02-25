
const storyEvents = {
  // General events
  general: [
    "Suddenly, the lights went out...",
    "A mysterious stranger appeared at the door.",
    "Thunder crashed outside as the storm intensified.",
    "The phone rang at midnight.",
    "A sealed envelope slipped under the door.",
    "The clock struck thirteen.",
    "Someone whispered a name no one recognized.",
    "The mirror showed something that wasn't there.",
  ],

  // Twist events - গল্পের মোড় ঘুরিয়ে দেয়
  twist: [
    "Meanwhile, unbeknownst to everyone, a secret was about to be revealed.",
    "But nothing was as it seemed...",
    "Just then, everything changed.",
    "What happened next, no one could have predicted.",
    "The truth was far stranger than anyone imagined.",
  ],

  // Action events
  action: [
    "Footsteps echoed in the corridor outside.",
    "A shadow moved across the window.",
    "The door slowly creaked open.",
    "Somewhere in the distance, an alarm began to ring.",
  ],
};


// FUNCTION 1: Random event generate করো

export const generateRandomEvent = (type: "general" | "twist" | "action" = "general"): string => {

  const events = storyEvents[type];
  const randomIndex = Math.floor(Math.random() * events.length);
  return events[randomIndex];
};


// FUNCTION 2: Event inject করবে কিনা?

export const shouldInjectEvent = (lineNumber: number): boolean => {


  if (lineNumber % 5 !== 0) return false; 
  return Math.random() < 0.4; 
};


// FUNCTION 3: Event type decide করো

export const getEventType = (lineNumber: number): "general" | "twist" | "action" => {
  
  if (lineNumber % 15 === 0) return "twist"; 
  if (lineNumber % 10 === 0) return "action"; 
  return "general"; 
};


// MAIN EXPORT: storyHandler.ts এ এটাই call হবে

export const processAIEvent = (lineNumber: number): string | null => {
  
  if (!shouldInjectEvent(lineNumber)) return null;

  const eventType = getEventType(lineNumber);
  return generateRandomEvent(eventType);
};