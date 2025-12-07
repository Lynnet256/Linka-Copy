/**
 * Chat Slice for WhatsApp-style Group Chat System
 * Handles real-time messaging, presence, typing indicators, and room management
 */

import { createSlice, PayloadAction, createAsyncThunk } from '@reduxjs/toolkit';

// Message interface
export interface Message {
  id: string;
  roomId: string;
  senderId: string;
  senderName: string;
  senderAvatar: string;
  content: string;
  type: 'text' | 'image' | 'video' | 'file' | 'audio' | 'system';
  mediaUrl?: string;
  mediaType?: string;
  fileName?: string;
  fileSize?: number;
  replyTo?: {
    id: string;
    content: string;
    senderName: string;
  };
  status: 'sending' | 'sent' | 'delivered' | 'read' | 'failed';
  readBy: string[];
  reactions: { emoji: string; userId: string }[];
  createdAt: string;
  updatedAt: string;
  isOptimistic?: boolean;
}

// Chat room interface
export interface ChatRoom {
  id: string;
  name: string;
  description?: string;
  type: 'direct' | 'group' | 'channel';
  avatarUrl?: string;
  members: RoomMember[];
  admins: string[];
  createdBy: string;
  lastMessage?: Message;
  unreadCount: number;
  isPinned: boolean;
  isMuted: boolean;
  createdAt: string;
  updatedAt: string;
}

// Room member interface
export interface RoomMember {
  id: string;
  username: string;
  displayName: string;
  avatarUrl: string;
  role: 'admin' | 'moderator' | 'member';
  isOnline: boolean;
  lastSeen: string;
  joinedAt: string;
}

// Typing indicator
export interface TypingIndicator {
  roomId: string;
  userId: string;
  username: string;
  timestamp: number;
}

// Message cursor for pagination
export interface MessageCursor {
  nextCursor: string | null;
  hasMore: boolean;
  totalCount: number;
}

// Upload progress
export interface UploadProgress {
  messageId: string;
  progress: number;
  status: 'uploading' | 'completed' | 'failed';
}

// Chat state interface
interface ChatState {
  // Rooms
  rooms: ChatRoom[];
  currentRoomId: string | null;
  isLoadingRooms: boolean;
  
  // Messages
  messages: Record<string, Message[]>; // roomId -> messages
  messageCursors: Record<string, MessageCursor>;
  isLoadingMessages: boolean;
  isLoadingMoreMessages: boolean;
  
  // Real-time
  isConnected: boolean;
  connectionStatus: 'connecting' | 'connected' | 'disconnected' | 'reconnecting';
  
  // Typing indicators
  typingIndicators: TypingIndicator[];
  
  // Presence
  onlineUsers: string[];
  
  // Upload
  uploadProgress: Record<string, UploadProgress>;
  
  // Draft messages
  drafts: Record<string, string>; // roomId -> draft content
  
  // Reply
  replyingTo: Message | null;
  
  // Search
  searchQuery: string;
  searchResults: Message[];
  isSearching: boolean;
  
  // Error handling
  error: string | null;
  retryQueue: Message[];
  
  // Offline support
  isOffline: boolean;
  pendingMessages: Message[];
}

const initialState: ChatState = {
  rooms: [],
  currentRoomId: null,
  isLoadingRooms: false,
  
  messages: {},
  messageCursors: {},
  isLoadingMessages: false,
  isLoadingMoreMessages: false,
  
  isConnected: false,
  connectionStatus: 'disconnected',
  
  typingIndicators: [],
  
  onlineUsers: [],
  
  uploadProgress: {},
  
  drafts: {},
  
  replyingTo: null,
  
  searchQuery: '',
  searchResults: [],
  isSearching: false,
  
  error: null,
  retryQueue: [],
  
  isOffline: false,
  pendingMessages: [],
};

// Mock data for development
const MOCK_ROOMS: ChatRoom[] = [
  {
    id: 'room1',
    name: 'Electronics Buyers',
    description: 'Group for electronics enthusiasts',
    type: 'group',
    avatarUrl: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=100&h=100&fit=crop',
    members: [
      {
        id: 'user1',
        username: 'john_buyer',
        displayName: 'John Buyer',
        avatarUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=50&h=50&fit=crop',
        role: 'admin',
        isOnline: true,
        lastSeen: new Date().toISOString(),
        joinedAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: 'user2',
        username: 'jane_seller',
        displayName: 'Jane Seller',
        avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=50&h=50&fit=crop',
        role: 'member',
        isOnline: true,
        lastSeen: new Date().toISOString(),
        joinedAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString(),
      },
    ],
    admins: ['user1'],
    createdBy: 'user1',
    lastMessage: {
      id: 'msg1',
      roomId: 'room1',
      senderId: 'user2',
      senderName: 'Jane Seller',
      senderAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=50&h=50&fit=crop',
      content: 'Just listed a new iPhone! Check it out 📱',
      type: 'text',
      status: 'read',
      readBy: ['user1'],
      reactions: [],
      createdAt: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
      updatedAt: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
    },
    unreadCount: 2,
    isPinned: true,
    isMuted: false,
    createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
  },
  {
    id: 'room2',
    name: 'Fashion Deals',
    description: 'Best fashion deals in Uganda',
    type: 'group',
    avatarUrl: 'https://images.unsplash.com/photo-1445205170230-053b83016050?w=100&h=100&fit=crop',
    members: [
      {
        id: 'user1',
        username: 'john_buyer',
        displayName: 'John Buyer',
        avatarUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=50&h=50&fit=crop',
        role: 'member',
        isOnline: true,
        lastSeen: new Date().toISOString(),
        joinedAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
      },
    ],
    admins: ['user3'],
    createdBy: 'user3',
    lastMessage: {
      id: 'msg2',
      roomId: 'room2',
      senderId: 'user3',
      senderName: 'Fashion Admin',
      senderAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=50&h=50&fit=crop',
      content: 'New arrivals this weekend! 🛍️',
      type: 'text',
      status: 'delivered',
      readBy: [],
      reactions: [],
      createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    },
    unreadCount: 5,
    isPinned: false,
    isMuted: false,
    createdAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
  },
];

const MOCK_MESSAGES: Record<string, Message[]> = {
  room1: [
    {
      id: 'msg1_1',
      roomId: 'room1',
      senderId: 'user1',
      senderName: 'John Buyer',
      senderAvatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=50&h=50&fit=crop',
      content: 'Hey everyone! Looking for a good laptop deal.',
      type: 'text',
      status: 'read',
      readBy: ['user2'],
      reactions: [{ emoji: '👍', userId: 'user2' }],
      createdAt: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
      updatedAt: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
    },
    {
      id: 'msg1_2',
      roomId: 'room1',
      senderId: 'user2',
      senderName: 'Jane Seller',
      senderAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=50&h=50&fit=crop',
      content: 'I have a MacBook Pro available! DM me for details.',
      type: 'text',
      status: 'read',
      readBy: ['user1'],
      reactions: [],
      createdAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
      updatedAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
    },
    {
      id: 'msg1_3',
      roomId: 'room1',
      senderId: 'user2',
      senderName: 'Jane Seller',
      senderAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=50&h=50&fit=crop',
      content: 'Just listed a new iPhone! Check it out 📱',
      type: 'text',
      status: 'read',
      readBy: ['user1'],
      reactions: [],
      createdAt: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
      updatedAt: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
    },
  ],
};

// Async thunks
export const fetchRooms = createAsyncThunk(
  'chat/fetchRooms',
  async (_, { rejectWithValue }) => {
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 800));
      return MOCK_ROOMS;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch rooms');
    }
  }
);

export const fetchMessages = createAsyncThunk(
  'chat/fetchMessages',
  async ({ roomId }: { roomId: string; cursor?: string }, { rejectWithValue }) => {
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 600));
      
      const messages = MOCK_MESSAGES[roomId] || [];
      
      return {
        roomId,
        messages,
        cursor: {
          nextCursor: null,
          hasMore: false,
          totalCount: messages.length,
        },
      };
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch messages');
    }
  }
);

export const sendMessage = createAsyncThunk(
  'chat/sendMessage',
  async (message: Omit<Message, 'id' | 'createdAt' | 'updatedAt' | 'status' | 'readBy' | 'reactions'>, { rejectWithValue }) => {
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const newMessage: Message = {
        ...message,
        id: `msg_${Date.now()}`,
        status: 'sent',
        readBy: [],
        reactions: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      
      return newMessage;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to send message');
    }
  }
);

export const markAsRead = createAsyncThunk(
  'chat/markAsRead',
  async ({ roomId, messageIds }: { roomId: string; messageIds: string[] }, { rejectWithValue }) => {
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 200));
      return { roomId, messageIds };
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to mark as read');
    }
  }
);

const chatSlice = createSlice({
  name: 'chat',
  initialState,
  reducers: {
    // Room management
    setCurrentRoom: (state, action: PayloadAction<string | null>) => {
      state.currentRoomId = action.payload;
      if (action.payload) {
        // Clear unread count when entering room
        const room = state.rooms.find(r => r.id === action.payload);
        if (room) {
          room.unreadCount = 0;
        }
      }
    },
    pinRoom: (state, action: PayloadAction<string>) => {
      const room = state.rooms.find(r => r.id === action.payload);
      if (room) {
        room.isPinned = !room.isPinned;
      }
    },
    muteRoom: (state, action: PayloadAction<string>) => {
      const room = state.rooms.find(r => r.id === action.payload);
      if (room) {
        room.isMuted = !room.isMuted;
      }
    },
    
    // Connection status
    setConnectionStatus: (state, action: PayloadAction<ChatState['connectionStatus']>) => {
      state.connectionStatus = action.payload;
      state.isConnected = action.payload === 'connected';
    },
    
    // Real-time message handling
    receiveMessage: (state, action: PayloadAction<Message>) => {
      const message = action.payload;
      const roomMessages = state.messages[message.roomId] || [];
      
      // Check if message already exists (deduplication)
      if (!roomMessages.find(m => m.id === message.id)) {
        state.messages[message.roomId] = [...roomMessages, message];
        
        // Update room's last message
        const room = state.rooms.find(r => r.id === message.roomId);
        if (room) {
          room.lastMessage = message;
          room.updatedAt = message.createdAt;
          
          // Increment unread if not current room
          if (state.currentRoomId !== message.roomId) {
            room.unreadCount += 1;
          }
        }
      }
    },
    
    // Optimistic message sending
    addOptimisticMessage: (state, action: PayloadAction<Message>) => {
      const message = { ...action.payload, isOptimistic: true };
      const roomMessages = state.messages[message.roomId] || [];
      state.messages[message.roomId] = [...roomMessages, message];
    },
    updateMessageStatus: (state, action: PayloadAction<{ messageId: string; roomId: string; status: Message['status'] }>) => {
      const { messageId, roomId, status } = action.payload;
      const messages = state.messages[roomId];
      if (messages) {
        const message = messages.find(m => m.id === messageId);
        if (message) {
          message.status = status;
          message.isOptimistic = false;
        }
      }
    },
    
    // Typing indicators
    setTyping: (state, action: PayloadAction<TypingIndicator>) => {
      const existing = state.typingIndicators.findIndex(
        t => t.roomId === action.payload.roomId && t.userId === action.payload.userId
      );
      
      if (existing >= 0) {
        state.typingIndicators[existing] = action.payload;
      } else {
        state.typingIndicators.push(action.payload);
      }
    },
    clearTyping: (state, action: PayloadAction<{ roomId: string; userId: string }>) => {
      state.typingIndicators = state.typingIndicators.filter(
        t => !(t.roomId === action.payload.roomId && t.userId === action.payload.userId)
      );
    },
    clearStaleTypingIndicators: (state) => {
      const now = Date.now();
      state.typingIndicators = state.typingIndicators.filter(
        t => now - t.timestamp < 5000 // Remove indicators older than 5 seconds
      );
    },
    
    // Presence
    setOnlineUsers: (state, action: PayloadAction<string[]>) => {
      state.onlineUsers = action.payload;
    },
    userOnline: (state, action: PayloadAction<string>) => {
      if (!state.onlineUsers.includes(action.payload)) {
        state.onlineUsers.push(action.payload);
      }
      // Update member status in rooms
      state.rooms.forEach(room => {
        const member = room.members.find(m => m.id === action.payload);
        if (member) {
          member.isOnline = true;
          member.lastSeen = new Date().toISOString();
        }
      });
    },
    userOffline: (state, action: PayloadAction<string>) => {
      state.onlineUsers = state.onlineUsers.filter(id => id !== action.payload);
      // Update member status in rooms
      state.rooms.forEach(room => {
        const member = room.members.find(m => m.id === action.payload);
        if (member) {
          member.isOnline = false;
          member.lastSeen = new Date().toISOString();
        }
      });
    },
    
    // Drafts
    setDraft: (state, action: PayloadAction<{ roomId: string; content: string }>) => {
      state.drafts[action.payload.roomId] = action.payload.content;
    },
    clearDraft: (state, action: PayloadAction<string>) => {
      delete state.drafts[action.payload];
    },
    
    // Reply
    setReplyingTo: (state, action: PayloadAction<Message | null>) => {
      state.replyingTo = action.payload;
    },
    
    // Upload progress
    setUploadProgress: (state, action: PayloadAction<UploadProgress>) => {
      state.uploadProgress[action.payload.messageId] = action.payload;
    },
    clearUploadProgress: (state, action: PayloadAction<string>) => {
      delete state.uploadProgress[action.payload];
    },
    
    // Search
    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.searchQuery = action.payload;
    },
    setSearchResults: (state, action: PayloadAction<Message[]>) => {
      state.searchResults = action.payload;
      state.isSearching = false;
    },
    clearSearch: (state) => {
      state.searchQuery = '';
      state.searchResults = [];
      state.isSearching = false;
    },
    
    // Offline support
    setOffline: (state, action: PayloadAction<boolean>) => {
      state.isOffline = action.payload;
    },
    addPendingMessage: (state, action: PayloadAction<Message>) => {
      state.pendingMessages.push(action.payload);
    },
    removePendingMessage: (state, action: PayloadAction<string>) => {
      state.pendingMessages = state.pendingMessages.filter(m => m.id !== action.payload);
    },
    
    // Error handling
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    addToRetryQueue: (state, action: PayloadAction<Message>) => {
      state.retryQueue.push(action.payload);
    },
    removeFromRetryQueue: (state, action: PayloadAction<string>) => {
      state.retryQueue = state.retryQueue.filter(m => m.id !== action.payload);
    },
    
    // Reset
    resetChatState: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      // Fetch rooms
      .addCase(fetchRooms.pending, (state) => {
        state.isLoadingRooms = true;
        state.error = null;
      })
      .addCase(fetchRooms.fulfilled, (state, action) => {
        state.isLoadingRooms = false;
        state.rooms = action.payload;
      })
      .addCase(fetchRooms.rejected, (state, action) => {
        state.isLoadingRooms = false;
        state.error = action.payload as string;
      })
      
      // Fetch messages
      .addCase(fetchMessages.pending, (state) => {
        state.isLoadingMessages = true;
      })
      .addCase(fetchMessages.fulfilled, (state, action) => {
        state.isLoadingMessages = false;
        state.messages[action.payload.roomId] = action.payload.messages;
        state.messageCursors[action.payload.roomId] = action.payload.cursor;
      })
      .addCase(fetchMessages.rejected, (state, action) => {
        state.isLoadingMessages = false;
        state.error = action.payload as string;
      })
      
      // Send message
      .addCase(sendMessage.fulfilled, (state, action) => {
        const message = action.payload;
        const roomMessages = state.messages[message.roomId] || [];
        
        // Replace optimistic message with real one
        const optimisticIndex = roomMessages.findIndex(m => m.isOptimistic && m.content === message.content);
        if (optimisticIndex >= 0) {
          roomMessages[optimisticIndex] = message;
        } else {
          roomMessages.push(message);
        }
        
        state.messages[message.roomId] = roomMessages;
        
        // Update room's last message
        const room = state.rooms.find(r => r.id === message.roomId);
        if (room) {
          room.lastMessage = message;
          room.updatedAt = message.createdAt;
        }
        
        // Clear draft
        delete state.drafts[message.roomId];
      })
      .addCase(sendMessage.rejected, (state, action) => {
        // Mark optimistic message as failed
        const failedMessage = action.meta.arg;
        const roomMessages = state.messages[failedMessage.roomId];
        if (roomMessages) {
          const message = roomMessages.find(m => m.isOptimistic && m.content === failedMessage.content);
          if (message) {
            message.status = 'failed';
          }
        }
      })
      
      // Mark as read
      .addCase(markAsRead.fulfilled, (state, action) => {
        const { roomId } = action.payload;
        const room = state.rooms.find(r => r.id === roomId);
        if (room) {
          room.unreadCount = 0;
        }
      });
  },
});

export const {
  setCurrentRoom,
  pinRoom,
  muteRoom,
  setConnectionStatus,
  receiveMessage,
  addOptimisticMessage,
  updateMessageStatus,
  setTyping,
  clearTyping,
  clearStaleTypingIndicators,
  setOnlineUsers,
  userOnline,
  userOffline,
  setDraft,
  clearDraft,
  setReplyingTo,
  setUploadProgress,
  clearUploadProgress,
  setSearchQuery,
  setSearchResults,
  clearSearch,
  setOffline,
  addPendingMessage,
  removePendingMessage,
  setError,
  addToRetryQueue,
  removeFromRetryQueue,
  resetChatState,
} = chatSlice.actions;

export default chatSlice.reducer;

// Selectors
export const selectRooms = (state: { chat: ChatState }) => state.chat.rooms;
export const selectCurrentRoom = (state: { chat: ChatState }) => 
  state.chat.rooms.find(r => r.id === state.chat.currentRoomId);
export const selectCurrentRoomId = (state: { chat: ChatState }) => state.chat.currentRoomId;
export const selectMessages = (state: { chat: ChatState }, roomId: string) => 
  state.chat.messages[roomId] || [];
export const selectCurrentMessages = (state: { chat: ChatState }) => 
  state.chat.currentRoomId ? state.chat.messages[state.chat.currentRoomId] || [] : [];
export const selectIsLoadingRooms = (state: { chat: ChatState }) => state.chat.isLoadingRooms;
export const selectIsLoadingMessages = (state: { chat: ChatState }) => state.chat.isLoadingMessages;
export const selectIsConnected = (state: { chat: ChatState }) => state.chat.isConnected;
export const selectConnectionStatus = (state: { chat: ChatState }) => state.chat.connectionStatus;
export const selectTypingIndicators = (state: { chat: ChatState }, roomId: string) => 
  state.chat.typingIndicators.filter(t => t.roomId === roomId);
export const selectOnlineUsers = (state: { chat: ChatState }) => state.chat.onlineUsers;
export const selectDraft = (state: { chat: ChatState }, roomId: string) => 
  state.chat.drafts[roomId] || '';
export const selectReplyingTo = (state: { chat: ChatState }) => state.chat.replyingTo;
export const selectUploadProgress = (state: { chat: ChatState }, messageId: string) => 
  state.chat.uploadProgress[messageId];
export const selectSearchQuery = (state: { chat: ChatState }) => state.chat.searchQuery;
export const selectSearchResults = (state: { chat: ChatState }) => state.chat.searchResults;
export const selectIsSearching = (state: { chat: ChatState }) => state.chat.isSearching;
export const selectError = (state: { chat: ChatState }) => state.chat.error;
export const selectIsOffline = (state: { chat: ChatState }) => state.chat.isOffline;
export const selectTotalUnreadCount = (state: { chat: ChatState }) => 
  state.chat.rooms.reduce((sum, room) => sum + room.unreadCount, 0);
