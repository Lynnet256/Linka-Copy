/**
 * Chat Page - WhatsApp-style Group Chat System
 * Full-featured chat interface with rooms, messages, typing indicators, and real-time updates
 */

import React, { useEffect, useRef, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Send,
  Paperclip,
  Smile,
  MoreVertical,
  Search,
  Phone,
  Video,
  Mic,
  X,
  Check,
  CheckCheck,
  Clock,
  AlertCircle,
  Users,
  Pin,
  BellOff,
  Bell,
  MessageCircle,
  Plus
} from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../store/store';
import {
  fetchRooms,
  fetchMessages,
  sendMessage,
  setCurrentRoom,
  setDraft,
  clearDraft,
  setReplyingTo,
  addOptimisticMessage,
  pinRoom,
  muteRoom,
  selectRooms,
  selectCurrentRoom,
  selectCurrentRoomId,
  selectCurrentMessages,
  selectIsLoadingRooms,
  selectIsLoadingMessages,
  selectConnectionStatus,
  selectDraft,
  selectReplyingTo,
  selectError,
  selectTotalUnreadCount,
  ChatRoom,
  Message
} from '../store/slices/chatSlice';
import { useAuth } from '../contexts/AuthContext';

// Room List Item Component
interface RoomListItemProps {
  room: ChatRoom;
  isActive: boolean;
  onClick: () => void;
  onPin: () => void;
  onMute: () => void;
}

const RoomListItem: React.FC<RoomListItemProps> = ({
  room,
  isActive,
  onClick,
  onPin,
  onMute
}) => {
  const [showMenu, setShowMenu] = useState(false);

  const formatTime = (dateString: string): string => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (days === 0) {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else if (days === 1) {
      return 'Yesterday';
    } else if (days < 7) {
      return date.toLocaleDateString([], { weekday: 'short' });
    } else {
      return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
    }
  };

  const truncateMessage = (content: string, maxLength: number = 40): string => {
    if (content.length <= maxLength) return content;
    return content.substring(0, maxLength) + '...';
  };

  return (
    <div
      className={`
        flex items-center p-3 cursor-pointer transition-colors relative
        ${isActive ? 'bg-blue-50' : 'hover:bg-gray-50'}
        ${room.isPinned ? 'border-l-4 border-l-yellow-400' : ''}
      `}
      onClick={onClick}
    >
      {/* Avatar */}
      <div className="relative flex-shrink-0">
        <img
          src={room.avatarUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(room.name)}&background=random`}
          alt={room.name}
          className="w-12 h-12 rounded-full object-cover"
        />
        {room.type === 'group' && (
          <div className="absolute -bottom-1 -right-1 bg-blue-500 rounded-full p-1">
            <Users className="w-3 h-3 text-white" />
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex-1 ml-3 min-w-0">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-gray-900 truncate">{room.name}</h3>
          <div className="flex items-center space-x-1">
            {room.isMuted && <BellOff className="w-3 h-3 text-gray-400" />}
            {room.isPinned && <Pin className="w-3 h-3 text-yellow-500" />}
            <span className="text-xs text-gray-500">
              {room.lastMessage && formatTime(room.lastMessage.createdAt)}
            </span>
          </div>
        </div>
        <div className="flex items-center justify-between mt-1">
          <p className="text-sm text-gray-500 truncate">
            {room.lastMessage ? (
              <>
                {room.lastMessage.senderId === 'currentUser' && (
                  <span className="mr-1">
                    {room.lastMessage.status === 'read' ? (
                      <CheckCheck className="w-3 h-3 inline text-blue-500" />
                    ) : room.lastMessage.status === 'delivered' ? (
                      <CheckCheck className="w-3 h-3 inline text-gray-400" />
                    ) : (
                      <Check className="w-3 h-3 inline text-gray-400" />
                    )}
                  </span>
                )}
                {truncateMessage(room.lastMessage.content)}
              </>
            ) : (
              'No messages yet'
            )}
          </p>
          {room.unreadCount > 0 && (
            <span className="bg-green-500 text-white text-xs rounded-full px-2 py-0.5 min-w-[20px] text-center">
              {room.unreadCount > 99 ? '99+' : room.unreadCount}
            </span>
          )}
        </div>
      </div>

      {/* Menu Button */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          setShowMenu(!showMenu);
        }}
        className="p-2 hover:bg-gray-100 rounded-full ml-2"
      >
        <MoreVertical className="w-4 h-4 text-gray-400" />
      </button>

      {/* Dropdown Menu */}
      {showMenu && (
        <>
          <div
            className="fixed inset-0 z-10"
            onClick={() => setShowMenu(false)}
          />
          <div className="absolute right-4 top-12 bg-white rounded-lg shadow-lg border z-20 py-1 min-w-[150px]">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onPin();
                setShowMenu(false);
              }}
              className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 flex items-center"
            >
              <Pin className="w-4 h-4 mr-2" />
              {room.isPinned ? 'Unpin' : 'Pin'}
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onMute();
                setShowMenu(false);
              }}
              className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 flex items-center"
            >
              {room.isMuted ? (
                <>
                  <Bell className="w-4 h-4 mr-2" />
                  Unmute
                </>
              ) : (
                <>
                  <BellOff className="w-4 h-4 mr-2" />
                  Mute
                </>
              )}
            </button>
          </div>
        </>
      )}
    </div>
  );
};

// Message Bubble Component
interface MessageBubbleProps {
  message: Message;
  isOwn: boolean;
  showAvatar: boolean;
  onReply: () => void;
}

const MessageBubble: React.FC<MessageBubbleProps> = ({
  message,
  isOwn,
  showAvatar,
  onReply
}) => {
  const formatTime = (dateString: string): string => {
    return new Date(dateString).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusIcon = () => {
    switch (message.status) {
      case 'sending':
        return <Clock className="w-3 h-3 text-gray-400" />;
      case 'sent':
        return <Check className="w-3 h-3 text-gray-400" />;
      case 'delivered':
        return <CheckCheck className="w-3 h-3 text-gray-400" />;
      case 'read':
        return <CheckCheck className="w-3 h-3 text-blue-500" />;
      case 'failed':
        return <AlertCircle className="w-3 h-3 text-red-500" />;
      default:
        return null;
    }
  };

  return (
    <div
      className={`flex ${isOwn ? 'justify-end' : 'justify-start'} mb-2 group`}
    >
      {/* Avatar for others */}
      {!isOwn && showAvatar && (
        <img
          src={message.senderAvatar}
          alt={message.senderName}
          className="w-8 h-8 rounded-full mr-2 flex-shrink-0"
        />
      )}
      {!isOwn && !showAvatar && <div className="w-8 mr-2" />}

      <div className={`max-w-[75%] ${isOwn ? 'order-1' : ''}`}>
        {/* Reply Preview */}
        {message.replyTo && (
          <div
            className={`
              px-3 py-2 rounded-t-lg text-xs border-l-4
              ${isOwn
                ? 'bg-green-100 border-green-500'
                : 'bg-gray-100 border-gray-400'
              }
            `}
          >
            <p className="font-semibold text-gray-700">{message.replyTo.senderName}</p>
            <p className="text-gray-500 truncate">{message.replyTo.content}</p>
          </div>
        )}

        {/* Message Content */}
        <div
          className={`
            px-4 py-2 rounded-2xl relative
            ${message.replyTo ? 'rounded-t-none' : ''}
            ${isOwn
              ? 'bg-green-500 text-white rounded-br-md'
              : 'bg-white text-gray-900 rounded-bl-md shadow-sm'
            }
            ${message.isOptimistic ? 'opacity-70' : ''}
          `}
        >
          {/* Sender Name (for group chats) */}
          {!isOwn && showAvatar && (
            <p className="text-xs font-semibold text-blue-600 mb-1">
              {message.senderName}
            </p>
          )}

          {/* Media Content */}
          {message.type === 'image' && message.mediaUrl && (
            <img
              src={message.mediaUrl}
              alt="Shared image"
              className="rounded-lg max-w-full mb-2"
            />
          )}

          {/* Text Content */}
          <p className="text-sm whitespace-pre-wrap break-words">
            {message.content}
          </p>

          {/* Time and Status */}
          <div
            className={`
              flex items-center justify-end space-x-1 mt-1
              ${isOwn ? 'text-green-100' : 'text-gray-400'}
            `}
          >
            <span className="text-xs">{formatTime(message.createdAt)}</span>
            {isOwn && getStatusIcon()}
          </div>
        </div>

        {/* Reactions */}
        {message.reactions.length > 0 && (
          <div className={`flex ${isOwn ? 'justify-end' : 'justify-start'} -mt-2`}>
            <div className="bg-white rounded-full shadow-sm px-2 py-1 flex items-center space-x-1">
              {message.reactions.slice(0, 3).map((reaction, index) => (
                <span key={index} className="text-sm">{reaction.emoji}</span>
              ))}
              {message.reactions.length > 3 && (
                <span className="text-xs text-gray-500">
                  +{message.reactions.length - 3}
                </span>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Reply Button (on hover) */}
      <button
        onClick={onReply}
        className={`
          opacity-0 group-hover:opacity-100 transition-opacity
          p-1 hover:bg-gray-100 rounded-full self-center mx-1
          ${isOwn ? 'order-0' : 'order-2'}
        `}
      >
        <MessageCircle className="w-4 h-4 text-gray-400" />
      </button>
    </div>
  );
};

// Chat Input Component
interface ChatInputProps {
  roomId: string;
  replyingTo: Message | null;
  onCancelReply: () => void;
}

const ChatInput: React.FC<ChatInputProps> = ({
  roomId,
  replyingTo,
  onCancelReply
}) => {
  const dispatch = useAppDispatch();
  const draft = useAppSelector((state) => selectDraft(state, roomId));
  const [message, setMessage] = useState(draft);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const { user } = useAuth();

  useEffect(() => {
    setMessage(draft);
  }, [draft]);

  useEffect(() => {
    if (replyingTo && inputRef.current) {
      inputRef.current.focus();
    }
  }, [replyingTo]);

  const handleSend = useCallback(() => {
    if (!message.trim() || !user) return;

    const optimisticMessage: Message = {
      id: `temp_${Date.now()}`,
      roomId,
      senderId: String(user.id) || 'currentUser',
      senderName: user.firstName || 'You',
      senderAvatar: user.location || 'https://ui-avatars.com/api/?name=You',
      content: message.trim(),
      type: 'text',
      status: 'sending',
      readBy: [],
      reactions: [],
      replyTo: replyingTo ? {
        id: replyingTo.id,
        content: replyingTo.content,
        senderName: replyingTo.senderName
      } : undefined,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isOptimistic: true
    };

    dispatch(addOptimisticMessage(optimisticMessage));
    dispatch(sendMessage({
      roomId,
      senderId: String(user.id) || 'currentUser',
      senderName: user.firstName || 'You',
      senderAvatar: user.location || 'https://ui-avatars.com/api/?name=You',
      content: message.trim(),
      type: 'text',
      replyTo: replyingTo ? {
        id: replyingTo.id,
        content: replyingTo.content,
        senderName: replyingTo.senderName
      } : undefined
    }));

    setMessage('');
    dispatch(clearDraft(roomId));
    onCancelReply();
  }, [message, roomId, replyingTo, dispatch, onCancelReply, user]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setMessage(e.target.value);
    dispatch(setDraft({ roomId, content: e.target.value }));
  };

  return (
    <div className="border-t bg-white p-3">
      {/* Reply Preview */}
      {replyingTo && (
        <div className="flex items-center justify-between bg-gray-100 rounded-lg px-3 py-2 mb-2">
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-blue-600">
              Replying to {replyingTo.senderName}
            </p>
            <p className="text-sm text-gray-500 truncate">{replyingTo.content}</p>
          </div>
          <button
            onClick={onCancelReply}
            className="p-1 hover:bg-gray-200 rounded-full ml-2"
          >
            <X className="w-4 h-4 text-gray-500" />
          </button>
        </div>
      )}

      {/* Input Area */}
      <div className="flex items-end space-x-2">
        {/* Emoji Button */}
        <button
          onClick={() => setShowEmojiPicker(!showEmojiPicker)}
          className="p-2 hover:bg-gray-100 rounded-full"
        >
          <Smile className="w-6 h-6 text-gray-500" />
        </button>

        {/* Attachment Button */}
        <button className="p-2 hover:bg-gray-100 rounded-full">
          <Paperclip className="w-6 h-6 text-gray-500" />
        </button>

        {/* Text Input */}
        <div className="flex-1 relative">
          <textarea
            ref={inputRef}
            value={message}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            placeholder="Type a message..."
            rows={1}
            className="w-full px-4 py-2 bg-gray-100 rounded-2xl resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 max-h-32"
            style={{ minHeight: '40px' }}
          />
        </div>

        {/* Send/Voice Button */}
        {message.trim() ? (
          <button
            onClick={handleSend}
            className="p-2 bg-green-500 hover:bg-green-600 rounded-full transition-colors"
          >
            <Send className="w-6 h-6 text-white" />
          </button>
        ) : (
          <button className="p-2 hover:bg-gray-100 rounded-full">
            <Mic className="w-6 h-6 text-gray-500" />
          </button>
        )}
      </div>
    </div>
  );
};

// Room List View Component
interface RoomListViewProps {
  onSelectRoom: (roomId: string) => void;
}

const RoomListView: React.FC<RoomListViewProps> = ({ onSelectRoom }) => {
  const dispatch = useAppDispatch();
  const rooms = useAppSelector(selectRooms);
  const isLoading = useAppSelector(selectIsLoadingRooms);
  const currentRoomId = useAppSelector(selectCurrentRoomId);
  const totalUnread = useAppSelector(selectTotalUnreadCount);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (rooms.length === 0) {
      dispatch(fetchRooms());
    }
  }, [dispatch, rooms.length]);

  const filteredRooms = rooms.filter(room =>
    room.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const sortedRooms = [...filteredRooms].sort((a, b) => {
    // Pinned rooms first
    if (a.isPinned && !b.isPinned) return -1;
    if (!a.isPinned && b.isPinned) return 1;
    // Then by last message time
    const aTime = a.lastMessage ? new Date(a.lastMessage.createdAt).getTime() : 0;
    const bTime = b.lastMessage ? new Date(b.lastMessage.createdAt).getTime() : 0;
    return bTime - aTime;
  });

  if (isLoading && rooms.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-green-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Header */}
      <div className="p-4 border-b">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-2xl font-bold text-gray-900">Chats</h1>
          <div className="flex items-center space-x-2">
            {totalUnread > 0 && (
              <span className="bg-green-500 text-white text-xs rounded-full px-2 py-1">
                {totalUnread} new
              </span>
            )}
            <button className="p-2 hover:bg-gray-100 rounded-full">
              <Plus className="w-5 h-5 text-gray-600" />
            </button>
            <button className="p-2 hover:bg-gray-100 rounded-full">
              <MoreVertical className="w-5 h-5 text-gray-600" />
            </button>
          </div>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search chats..."
            className="w-full pl-10 pr-4 py-2 bg-gray-100 rounded-full focus:outline-none focus:ring-2 focus:ring-green-500"
          />
        </div>
      </div>

      {/* Room List */}
      <div className="flex-1 overflow-y-auto">
        {sortedRooms.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-500 p-8">
            <MessageCircle className="w-16 h-16 mb-4 text-gray-300" />
            <p className="text-lg font-medium">No chats yet</p>
            <p className="text-sm text-center mt-2">
              Start a conversation with buyers and sellers
            </p>
          </div>
        ) : (
          sortedRooms.map((room) => (
            <RoomListItem
              key={room.id}
              room={room}
              isActive={room.id === currentRoomId}
              onClick={() => onSelectRoom(room.id)}
              onPin={() => dispatch(pinRoom(room.id))}
              onMute={() => dispatch(muteRoom(room.id))}
            />
          ))
        )}
      </div>
    </div>
  );
};

// Chat Room View Component
interface ChatRoomViewProps {
  onBack: () => void;
}

const ChatRoomView: React.FC<ChatRoomViewProps> = ({ onBack }) => {
  const dispatch = useAppDispatch();
  const currentRoom = useAppSelector(selectCurrentRoom);
  const messages = useAppSelector(selectCurrentMessages);
  const isLoading = useAppSelector(selectIsLoadingMessages);
  const replyingTo = useAppSelector(selectReplyingTo);
  const connectionStatus = useAppSelector(selectConnectionStatus);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { user } = useAuth();

  useEffect(() => {
    if (currentRoom) {
      dispatch(fetchMessages({ roomId: currentRoom.id }));
    }
  }, [currentRoom, dispatch]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleReply = (message: Message) => {
    dispatch(setReplyingTo(message));
  };

  const handleCancelReply = () => {
    dispatch(setReplyingTo(null));
  };

  if (!currentRoom) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gray-50">
        <div className="text-center text-gray-500">
          <MessageCircle className="w-16 h-16 mx-auto mb-4 text-gray-300" />
          <p>Select a chat to start messaging</p>
        </div>
      </div>
    );
  }

  // Group messages by date
  const groupedMessages: { date: string; messages: Message[] }[] = [];
  let currentDate = '';

  messages.forEach((message) => {
    const messageDate = new Date(message.createdAt).toLocaleDateString();
    if (messageDate !== currentDate) {
      currentDate = messageDate;
      groupedMessages.push({ date: messageDate, messages: [message] });
    } else {
      groupedMessages[groupedMessages.length - 1].messages.push(message);
    }
  });

  return (
    <div className="flex flex-col h-full bg-gray-100">
      {/* Header */}
      <div className="bg-white border-b px-4 py-3 flex items-center">
        <button
          onClick={onBack}
          className="p-2 hover:bg-gray-100 rounded-full mr-2 md:hidden"
        >
          <ArrowLeft className="w-5 h-5 text-gray-600" />
        </button>

        <img
          src={currentRoom.avatarUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(currentRoom.name)}`}
          alt={currentRoom.name}
          className="w-10 h-10 rounded-full"
        />

        <div className="flex-1 ml-3">
          <h2 className="font-semibold text-gray-900">{currentRoom.name}</h2>
          <p className="text-xs text-gray-500">
            {currentRoom.type === 'group'
              ? `${currentRoom.members.length} members`
              : connectionStatus === 'connected' ? 'Online' : 'Offline'
            }
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button className="p-2 hover:bg-gray-100 rounded-full">
            <Video className="w-5 h-5 text-gray-600" />
          </button>
          <button className="p-2 hover:bg-gray-100 rounded-full">
            <Phone className="w-5 h-5 text-gray-600" />
          </button>
          <button className="p-2 hover:bg-gray-100 rounded-full">
            <MoreVertical className="w-5 h-5 text-gray-600" />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div
        className="flex-1 overflow-y-auto p-4"
        style={{
          backgroundImage: 'url("data:image/svg+xml,%3Csvg width="60" height="60" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg"%3E%3Cg fill="none" fill-rule="evenodd"%3E%3Cg fill="%239C92AC" fill-opacity="0.05"%3E%3Cpath d="M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z"/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")'
        }}
      >
        {isLoading ? (
          <div className="flex justify-center py-8">
            <div className="w-8 h-8 border-4 border-green-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-500">
            <p>No messages yet</p>
            <p className="text-sm">Start the conversation!</p>
          </div>
        ) : (
          groupedMessages.map((group, groupIndex) => (
            <div key={groupIndex}>
              {/* Date Separator */}
              <div className="flex justify-center my-4">
                <span className="bg-white px-3 py-1 rounded-full text-xs text-gray-500 shadow-sm">
                  {group.date === new Date().toLocaleDateString()
                    ? 'Today'
                    : group.date
                  }
                </span>
              </div>

              {/* Messages */}
              {group.messages.map((message, index) => {
                const isOwn = message.senderId === (String(user?.id) || 'currentUser');
                const showAvatar =
                  index === 0 ||
                  group.messages[index - 1].senderId !== message.senderId;

                return (
                  <MessageBubble
                    key={message.id}
                    message={message}
                    isOwn={isOwn}
                    showAvatar={showAvatar}
                    onReply={() => handleReply(message)}
                  />
                );
              })}
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <ChatInput
        roomId={currentRoom.id}
        replyingTo={replyingTo}
        onCancelReply={handleCancelReply}
      />
    </div>
  );
};

// Main Chat Page Component
const ChatPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const currentRoomId = useAppSelector(selectCurrentRoomId);
  const error = useAppSelector(selectError);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, navigate]);

  const handleSelectRoom = (roomId: string) => {
    dispatch(setCurrentRoom(roomId));
  };

  const handleBack = () => {
    dispatch(setCurrentRoom(null));
  };

  // Error state
  if (error) {
    return (
      <div className="fixed inset-0 bg-white flex flex-col items-center justify-center">
        <AlertCircle className="w-16 h-16 text-red-500 mb-4" />
        <p className="text-lg text-gray-900 mb-2">Something went wrong</p>
        <p className="text-gray-500 mb-4">{error}</p>
        <button
          onClick={() => dispatch(fetchRooms())}
          className="px-6 py-2 bg-green-500 text-white rounded-full hover:bg-green-600"
        >
          Retry
        </button>
      </div>
    );
  }

  // Mobile view - show either list or chat
  if (isMobile) {
    return (
      <div className="fixed inset-0 bg-white pb-16">
        {currentRoomId ? (
          <ChatRoomView onBack={handleBack} />
        ) : (
          <RoomListView onSelectRoom={handleSelectRoom} />
        )}
      </div>
    );
  }

  // Desktop view - split screen
  return (
    <div className="fixed inset-0 flex bg-white">
      {/* Room List - Left Panel */}
      <div className="w-96 border-r flex-shrink-0">
        <RoomListView onSelectRoom={handleSelectRoom} />
      </div>

      {/* Chat Room - Right Panel */}
      <div className="flex-1">
        <ChatRoomView onBack={handleBack} />
      </div>
    </div>
  );
};

export default ChatPage;
