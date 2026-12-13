import React, { useEffect, useRef, useState, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import Message from '../features/Message';
import EmojiPicker from '../component/custom/EmojiPicker';
import StickerPicker from '../component/custom/StickerPicker';
import AiWritingAssistant from '../component/custom/AiWritingAssistant';
import AiReplySuggestions from '../component/custom/AiReplySuggestions';
import ProfileUI from '../component/ui/profileUI.js/ProfileUI';
import fetcher from '../helper/fetcher';
import { playSentMessageSound } from '../helper/sound';

// Material Icons
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import SearchIcon from '@mui/icons-material/Search';
import CloseIcon from '@mui/icons-material/Close';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import SendIcon from '@mui/icons-material/Send';
import SentimentSatisfiedAltIcon from '@mui/icons-material/SentimentSatisfiedAlt';
import StyleOutlinedIcon from '@mui/icons-material/StyleOutlined';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import DeleteSweepIcon from '@mui/icons-material/DeleteSweep';
import WavingHandIcon from '@mui/icons-material/WavingHand';
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import QuickreplyOutlinedIcon from '@mui/icons-material/QuickreplyOutlined';
import BlockIcon from '@mui/icons-material/Block';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';

// MUI Components
import {
  Drawer,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button as MuiButton,
  CircularProgress,
} from '@mui/material';

const Chat = () => {
  const { user, receiver, setReceiver } = useAuth();
  const {
    socket,
    isUserOnline,
    updateRecentConversation,
    sendInvite,
    respondInvite,
    blockUser,
    unblockUser,
    fetchConnectedUsers,
    fetchPendingInvites,
  } = useSocket();

  const senderId = user?._id;
  const receiverId = receiver?._id;

  // Instagram-style Handles and Unique IDs
  const receiverHandle = receiver?.username
    ? `@${receiver.username.replace(/^@/, '')}`
    : `@user_${receiver?._id ? String(receiver._id).slice(-6) : 'anonymous'}`;

  const receiverUniqueId =
    receiver?.uniqueId || (receiver?._id ? `u_${String(receiver._id).slice(-8)}` : '');

  // Connection & Chat Invite State
  const [connectionStatus, setConnectionStatus] = useState('checking'); // 'checking' | 'accepted' | 'pending_sent' | 'pending_received' | 'none'
  const [inviteData, setInviteData] = useState(null);
  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [inviteNote, setInviteNote] = useState("Hey! Let's chat.");
  const [isSendingInvite, setIsSendingInvite] = useState(false);

  // Chat State
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showStickerPicker, setShowStickerPicker] = useState(false);
  const [showAiAssistant, setShowAiAssistant] = useState(false);
  const [showAiReplies, setShowAiReplies] = useState(false);
  const [openProfileDrawer, setOpenProfileDrawer] = useState(false);
  const [showRightPanel, setShowRightPanel] = useState(true);
  const [replyingTo, setReplyingTo] = useState(null);

  // Image Upload State
  const [selectedImage, setSelectedImage] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [lightboxImage, setLightboxImage] = useState(null);

  // In-Chat Search State
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentMatchIndex, setCurrentMatchIndex] = useState(0);

  // Dialogs
  const [showClearDialog, setShowClearDialog] = useState(false);
  const [showBlockDialog, setShowBlockDialog] = useState(false);
  const [isBlocking, setIsBlocking] = useState(false);
  const [deleteDialogData, setDeleteDialogData] = useState(null);

  // Scroll & UI refs
  const messagesEndRef = useRef(null);
  const chatContainerRef = useRef(null);
  const fileInputRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const [showScrollBottom, setShowScrollBottom] = useState(false);
  const [newMessagesWhileScrolled, setNewMessagesWhileScrolled] = useState(0);

  const isReceiverOnline = isUserOnline(receiverId);

  // Scroll ONLY the message container to bottom (never ancestor containers)
  const scrollToBottom = (behavior = 'smooth') => {
    const container = chatContainerRef.current;
    if (container) {
      container.scrollTo({
        top: container.scrollHeight,
        behavior,
      });
    }
    setNewMessagesWhileScrolled(0);
  };

  const handleScroll = () => {
    if (!chatContainerRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = chatContainerRef.current;
    const distanceFromBottom = scrollHeight - scrollTop - clientHeight;
    const isScrolledUp = distanceFromBottom > 200;
    setShowScrollBottom(isScrolledUp);
    if (!isScrolledUp) {
      setNewMessagesWhileScrolled(0);
    }
  };

  // 1. Check Chat Invite / Connection Status when contact changes
  useEffect(() => {
    if (!receiverId) return;
    setConnectionStatus('checking');
    setShowAiAssistant(false);
    setShowAiReplies(false);
    setShowEmojiPicker(false);
    setShowStickerPicker(false);

    fetcher
      .get(`/invite/status/${receiverId}`)
      .then((res) => {
        if (res.data?.success) {
          const status = res.data.data.status;
          setConnectionStatus(status);
          setInviteData(res.data.data);
        }
      })
      .catch((err) => {
        console.error('Error checking invite status:', err);
        setConnectionStatus('none');
      });
  }, [receiverId]);

  // Listen for real-time invite acceptance & block/unblock events
  useEffect(() => {
    if (!socket || !receiverId) return;

    const handleInviteAccepted = ({ partner }) => {
      const partnerId = String(partner?._id || partner);
      if (partnerId === String(receiverId)) {
        setConnectionStatus('accepted');
        fetchConnectedUsers();
        socket.emit('joinRoom', receiverId, senderId);
        socket.emit('fetchMessages', { receiverId, senderId });
      }
    };

    const handleUserBlocked = ({ partnerId, blockedBy }) => {
      if (String(partnerId) === String(receiverId)) {
        setConnectionStatus('blocked');
        setInviteData({
          status: 'blocked',
          blockedBy,
          isBlockedByMe: String(blockedBy) === String(senderId),
        });
      }
    };

    const handleUserUnblocked = ({ partnerId }) => {
      if (String(partnerId) === String(receiverId)) {
        setConnectionStatus('none');
        setInviteData({ status: 'none' });
      }
    };

    socket.on('chatInviteAccepted', handleInviteAccepted);
    socket.on('userBlocked', handleUserBlocked);
    socket.on('userUnblocked', handleUserUnblocked);

    return () => {
      socket.off('chatInviteAccepted', handleInviteAccepted);
      socket.off('userBlocked', handleUserBlocked);
      socket.off('userUnblocked', handleUserUnblocked);
    };
  }, [socket, receiverId, senderId, fetchConnectedUsers]);

  // 2. Join room & fetch messages ONLY if invite is accepted
  useEffect(() => {
    if (!socket || !senderId || !receiverId || connectionStatus !== 'accepted') return;

    socket.emit('joinRoom', receiverId, senderId);
    socket.emit('fetchMessages', { receiverId, senderId });

    const handleAllMessages = (msgs) => {
      setMessages(
        msgs.map((msg) => ({
          ...msg,
          isSender: String(msg.senderId?._id || msg.senderId) === String(senderId),
          name:
            String(msg.senderId?._id || msg.senderId) === String(senderId)
              ? 'You'
              : receiverHandle,
          username:
            String(msg.senderId?._id || msg.senderId) === String(senderId)
              ? user?.username
              : receiver?.username,
          time: new Date(msg.createdAt || msg.timestamp).toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          }),
          avatar:
            String(msg.senderId?._id || msg.senderId) === String(senderId)
              ? user?.profile_image
              : receiver?.profile_image,
        }))
      );
      setTimeout(() => scrollToBottom('auto'), 80);
    };

    const handleMessageReceived = (newMsg) => {
      const isCurrentConversation =
        (String(newMsg.senderId?._id || newMsg.senderId) === String(receiverId) &&
          String(newMsg.receiverId?._id || newMsg.receiverId) === String(senderId)) ||
        (String(newMsg.senderId?._id || newMsg.senderId) === String(senderId) &&
          String(newMsg.receiverId?._id || newMsg.receiverId) === String(receiverId));

      if (isCurrentConversation) {
        const formattedMsg = {
          ...newMsg,
          isSender: String(newMsg.senderId?._id || newMsg.senderId) === String(senderId),
          name:
            String(newMsg.senderId?._id || newMsg.senderId) === String(senderId)
              ? 'You'
              : receiverHandle,
          username:
            String(newMsg.senderId?._id || newMsg.senderId) === String(senderId)
              ? user?.username
              : receiver?.username,
          time: new Date(newMsg.createdAt || newMsg.timestamp).toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          }),
          avatar:
            String(newMsg.senderId?._id || newMsg.senderId) === String(senderId)
              ? user?.profile_image
              : receiver?.profile_image,
        };

        setMessages((prev) => [...prev, formattedMsg]);

        if (String(newMsg.senderId?._id || newMsg.senderId) === String(receiverId)) {
          socket.emit('markAsRead', {
            receiverId: senderId,
            senderId: receiverId,
          });
        }

        if (chatContainerRef.current) {
          const { scrollTop, scrollHeight, clientHeight } = chatContainerRef.current;
          const isAtBottom = scrollHeight - scrollTop - clientHeight < 150;
          if (isAtBottom) {
            setTimeout(() => scrollToBottom('smooth'), 50);
          } else {
            setNewMessagesWhileScrolled((prev) => prev + 1);
          }
        }
      }
    };

    const handleMessagesRead = ({ readBy }) => {
      if (String(readBy) === String(receiverId)) {
        setMessages((prev) =>
          prev.map((msg) => (msg.isSender ? { ...msg, status: 'read' } : msg))
        );
      }
    };

    const handleMessageReacted = ({ messageId, reactions }) => {
      setMessages((prev) =>
        prev.map((msg) => (msg._id === messageId ? { ...msg, reactions } : msg))
      );
    };

    const handleMessageDeleted = ({ messageId, deleteForEveryone }) => {
      if (deleteForEveryone) {
        setMessages((prev) =>
          prev.map((msg) =>
            msg._id === messageId
              ? {
                  ...msg,
                  deletedForEveryone: true,
                  message: 'This message was deleted',
                  fileUrl: null,
                }
              : msg
          )
        );
      } else {
        setMessages((prev) => prev.filter((msg) => msg._id !== messageId));
      }
    };

    const handleChatCleared = ({ clearedBy, partnerId } = {}) => {
      if (
        !clearedBy ||
        String(clearedBy) === String(receiverId) ||
        String(partnerId) === String(receiverId)
      ) {
        setMessages([]);
      }
    };

    const handleTyping = ({ senderId: typingUser }) => {
      if (String(typingUser) === String(receiverId)) {
        setIsTyping(true);
      }
    };

    const handleStopTyping = ({ senderId: typingUser }) => {
      if (String(typingUser) === String(receiverId)) {
        setIsTyping(false);
      }
    };

    socket.on('allMessages', handleAllMessages);
    socket.on('messageReceived', handleMessageReceived);
    socket.on('messagesRead', handleMessagesRead);
    socket.on('messageReacted', handleMessageReacted);
    socket.on('messageDeleted', handleMessageDeleted);
    socket.on('chatCleared', handleChatCleared);
    socket.on('typing', handleTyping);
    socket.on('stop typing', handleStopTyping);

    return () => {
      socket.off('allMessages', handleAllMessages);
      socket.off('messageReceived', handleMessageReceived);
      socket.off('messagesRead', handleMessagesRead);
      socket.off('messageReacted', handleMessageReacted);
      socket.off('messageDeleted', handleMessageDeleted);
      socket.off('chatCleared', handleChatCleared);
      socket.off('typing', handleTyping);
      socket.off('stop typing', handleStopTyping);
    };
  }, [socket, receiverId, senderId, connectionStatus, receiverHandle, receiver?.username, receiver?.profile_image, user?.username, user?.profile_image]);

  // Handle typing input with debounce
  const handleInputChange = (e) => {
    const val = e.target.value;
    setInputMessage(val);

    if (!socket || !receiverId || !senderId || connectionStatus !== 'accepted') return;

    socket.emit('typing', receiverId, senderId);

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      socket.emit('stop typing', receiverId, senderId);
    }, 1500);
  };

  // Image selection
  const handleImageSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Please select an image file (PNG, JPG, WebP, GIF)');
      return;
    }

    const reader = new FileReader();
    reader.onload = (uploadEvent) => {
      setSelectedImage({
        file,
        preview: URL.createObjectURL(file),
        base64: uploadEvent.target.result,
      });
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  // Send message handler
  const handleSendMessage = async (e) => {
    if (e) e.preventDefault();

    if (connectionStatus !== 'accepted') {
      alert('Chat invite must be accepted before messages can be sent.');
      return;
    }

    const trimmedText = inputMessage.trim();
    if (!trimmedText && !selectedImage) return;

    if (!socket || !senderId || !receiverId) return;

    socket.emit('stop typing', receiverId, senderId);
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);

    let messageType = 'text';
    let fileUrl = null;
    let fileName = null;

    if (selectedImage) {
      setIsUploading(true);
      try {
        const uploadRes = await fetcher.post('/message/upload', {
          fileData: selectedImage.base64,
        });
        if (uploadRes.data?.success) {
          fileUrl = uploadRes.data.data.url;
          fileName = selectedImage.file.name;
          messageType = 'image';
        }
      } catch (err) {
        console.error('Image upload fallback:', err);
        fileUrl = selectedImage.base64;
        fileName = selectedImage.file.name;
        messageType = 'image';
      } finally {
        setIsUploading(false);
      }
    }

    const payload = {
      senderId,
      receiverId,
      message: trimmedText,
      messageType,
      fileUrl,
      fileName,
      replyTo: replyingTo
        ? {
            messageId: replyingTo._id,
            message:
              replyingTo.message ||
              (replyingTo.messageType === 'image' ? 'Photo' : 'Attachment'),
            senderName: replyingTo.isSender ? 'You' : receiverHandle,
          }
        : null,
    };

    socket.emit('newMessage', payload);
    playSentMessageSound();

    updateRecentConversation(receiverId, {
      lastMessage: trimmedText || (messageType === 'image' ? '📷 Photo' : 'Attachment'),
      lastMessageTime: new Date().toISOString(),
      lastMessageType: messageType,
      lastSenderId: senderId,
    });

    setInputMessage('');
    setSelectedImage(null);
    setReplyingTo(null);
    setShowEmojiPicker(false);
    setShowStickerPicker(false);
    setShowAiAssistant(false);
    setShowAiReplies(false);
  };

  // Send sticker handler (supports mssgs-stickers.com animated URLs & fallback IDs)
  const handleSendSticker = (sticker) => {
    if (connectionStatus !== 'accepted' || !socket || !senderId || !receiverId || !sticker) {
      return;
    }

    const stickerLabel = sticker.name || sticker.label || 'Sticker';
    const stickerUrl =
      sticker.animationUrl ||
      sticker.posterUrl ||
      sticker.thumbnailUrl ||
      `sticker:${sticker.id}`;

    const payload = {
      senderId,
      receiverId,
      message: stickerLabel,
      messageType: 'sticker',
      fileUrl: stickerUrl,
      fileName: sticker.id,
      replyTo: replyingTo
        ? {
            messageId: replyingTo._id,
            message:
              replyingTo.message ||
              (replyingTo.messageType === 'image'
                ? 'Photo'
                : replyingTo.messageType === 'sticker'
                ? 'Sticker'
                : 'Attachment'),
            senderName: replyingTo.isSender ? 'You' : receiverHandle,
          }
        : null,
    };

    socket.emit('newMessage', payload);
    playSentMessageSound();

    updateRecentConversation(receiverId, {
      lastMessage: `🎨 ${stickerLabel}`,
      lastMessageTime: new Date().toISOString(),
      lastMessageType: 'sticker',
      lastSenderId: senderId,
    });

    setReplyingTo(null);
    setShowStickerPicker(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // Reactions
  const handleReact = (messageId, emoji) => {
    if (!socket || !senderId || connectionStatus !== 'accepted') return;
    socket.emit('reactMessage', {
      messageId,
      userId: senderId,
      emoji,
      receiverId,
    });
  };

  // Delete message
  const handleDeleteMessage = (msg) => {
    setDeleteDialogData({ message: msg });
  };

  const confirmDeleteMessage = (deleteForEveryone) => {
    if (!deleteDialogData?.message || !socket) return;
    const msgId = deleteDialogData.message._id;

    socket.emit('deleteMessage', {
      messageId: msgId,
      senderId,
      receiverId,
      deleteForEveryone,
    });

    setDeleteDialogData(null);
  };

  // Delete chat from BOTH sides
  const handleConfirmClearChat = () => {
    if (!socket || !senderId || !receiverId) return;
    socket.emit('clearChat', { senderId, receiverId });
    setMessages([]);
    setShowClearDialog(false);
    setOpenProfileDrawer(false);
  };

  // Block user handler
  const handleConfirmBlockUser = async () => {
    if (!receiverId) return;
    setIsBlocking(true);
    try {
      await blockUser(receiverId);
      setConnectionStatus('blocked');
      setInviteData({
        status: 'blocked',
        blockedBy: String(senderId),
        isBlockedByMe: true,
      });
      setShowBlockDialog(false);
      setOpenProfileDrawer(false);
    } catch (err) {
      alert(err.message || 'Error blocking user');
    } finally {
      setIsBlocking(false);
    }
  };

  // Unblock user handler
  const handleUnblockUser = async () => {
    if (!receiverId) return;
    try {
      await unblockUser(receiverId);
      setConnectionStatus('none');
      setInviteData({ status: 'none' });
    } catch (err) {
      alert(err.message || 'Error unblocking user');
    }
  };

  // Send Chat Invite action
  const handleSendInvite = async () => {
    setIsSendingInvite(true);
    try {
      await sendInvite(receiverId, inviteNote);
      setConnectionStatus('pending_sent');
      setInviteModalOpen(false);
    } catch (err) {
      alert(err.message || 'Error sending invite');
    } finally {
      setIsSendingInvite(false);
    }
  };

  // Respond to Chat Invite action (Accept / Decline)
  const handleRespondInvite = async (action) => {
    if (!inviteData?.inviteId) return;
    try {
      await respondInvite(inviteData.inviteId, action);
      if (action === 'accept') {
        setConnectionStatus('accepted');
        fetchConnectedUsers();
      } else {
        setReceiver(null);
      }
      fetchPendingInvites();
    } catch (err) {
      alert(err.message || 'Error responding to invite');
    }
  };

  // In-Chat Search Matches
  const searchMatches = useMemo(() => {
    if (!searchQuery.trim()) return [];
    return messages
      .map((msg, index) => ({ msg, index }))
      .filter(({ msg }) =>
        (msg.message || '').toLowerCase().includes(searchQuery.toLowerCase())
      );
  }, [messages, searchQuery]);

  // Group messages by Date
  const groupedMessages = useMemo(() => {
    const groups = [];
    let lastDate = '';

    messages.forEach((msg) => {
      const msgDate = new Date(msg.createdAt || msg.timestamp);
      const today = new Date();
      const yesterday = new Date();
      yesterday.setDate(today.getDate() - 1);

      let dateLabel = '';
      if (msgDate.toDateString() === today.toDateString()) {
        dateLabel = 'Today';
      } else if (msgDate.toDateString() === yesterday.toDateString()) {
        dateLabel = 'Yesterday';
      } else {
        dateLabel = msgDate.toLocaleDateString([], {
          weekday: 'short',
          month: 'short',
          day: 'numeric',
        });
      }

      if (dateLabel !== lastDate) {
        groups.push({ type: 'date', label: dateLabel });
        lastDate = dateLabel;
      }
      groups.push({ type: 'message', data: msg });
    });

    return groups;
  }, [messages]);

  const sharedImages = useMemo(
    () => messages.filter((msg) => msg.messageType === 'image' && msg.fileUrl && !msg.deletedForEveryone),
    [messages]
  );

  const inputEmojiMode = useMemo(() => {
    const trimmed = inputMessage.trim();
    if (!trimmed) return 'none';
    const emojiRegex = /(\p{Extended_Pictographic}(?:\u200d\p{Extended_Pictographic}|\ufe0f|\u20e3)*)/gu;
    const hasEmoji = emojiRegex.test(trimmed);
    if (!hasEmoji) return 'none';
    const nonEmoji = trimmed.replace(emojiRegex, '').replace(/\s+/g, '');
    return nonEmoji.length === 0 ? 'only' : 'mixed';
  }, [inputMessage]);

  return (
    <div className="flex h-full min-h-0 w-full overflow-hidden select-none">
      {/* CENTER PANE: Main Chat Column */}
      <div className="flex flex-col flex-1 min-w-0 min-h-0 h-full bg-transparent relative overflow-hidden">
        {/* 1. Frosted Dark Glass Chat Header */}
        <header className="shrink-0 px-4 sm:px-5 py-3 bg-slate-950/35 backdrop-blur-xl border-b border-white/10 flex items-center justify-between z-10">
          <div className="flex items-center space-x-3 min-w-0">
            <button
              type="button"
              onClick={() => setReceiver(null)}
              className="p-2 -ml-1 text-white/70 hover:text-white hover:bg-white/10 rounded-xl transition-all md:hidden"
              title="Back to contacts"
            >
              <ArrowBackIcon sx={{ fontSize: 20 }} />
            </button>

            <div
              className="relative cursor-pointer shrink-0 group"
              onClick={() => setOpenProfileDrawer(true)}
            >
              <img
                src={
                  receiver?.profile_image ||
                  `https://ui-avatars.com/api/?background=6366f1&color=fff&size=128&rounded=true&name=${encodeURIComponent(receiverHandle)}`
                }
                alt={receiverHandle}
                className="w-10 h-10 rounded-full object-cover shadow-md ring-2 ring-white/15 group-hover:ring-pink-400/60 group-hover:scale-105 transition-all duration-200"
              />
              <span
                className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-[#121526] ${
                  isReceiverOnline ? 'bg-emerald-400' : 'bg-slate-500'
                }`}
                title={isReceiverOnline ? 'Online' : 'Offline'}
              />
            </div>

            <div
              className="min-w-0 cursor-pointer"
              onClick={() => setOpenProfileDrawer(true)}
            >
              <h2 className="text-sm sm:text-base font-extrabold tracking-tight text-white truncate hover:text-pink-300 transition-colors">
                {receiverHandle}
              </h2>
              <div className="flex items-center space-x-1.5 h-4">
                {isTyping ? (
                  <div className="flex items-center space-x-1.5 text-emerald-400 text-xs font-semibold animate-fade-in">
                    <span className="flex space-x-1">
                      <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-bounce [animation-delay:-0.3s]" />
                      <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-bounce [animation-delay:-0.15s]" />
                      <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-bounce" />
                    </span>
                    <span>typing...</span>
                  </div>
                ) : (
                  <div className="flex items-center space-x-2">
                    <span
                      className={`text-xs ${
                        isReceiverOnline ? 'text-emerald-400 font-medium' : 'text-white/45'
                      }`}
                    >
                      {isReceiverOnline ? 'Active now' : 'Offline'}
                    </span>
                    <span className="text-[10px] font-mono text-white/30">
                      {receiverUniqueId}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Action Header Controls (Electric Blue / Accent Icons) */}
          <div className="flex items-center space-x-1">
            {connectionStatus === 'accepted' && (
              <>
                <Tooltip title="Search in chat" arrow>
                  <button
                    type="button"
                    onClick={() => {
                      setShowSearch(!showSearch);
                      setSearchQuery('');
                    }}
                    className={`p-2 rounded-xl transition-all hover:scale-105 ${
                      showSearch
                        ? 'bg-sky-500/20 text-sky-300'
                        : 'text-sky-400 hover:bg-white/10 hover:text-sky-300'
                    }`}
                  >
                    <SearchIcon sx={{ fontSize: 20 }} />
                  </button>
                </Tooltip>

                <Tooltip title="Delete chat for both" arrow>
                  <button
                    type="button"
                    onClick={() => setShowClearDialog(true)}
                    className="p-2 text-sky-400 hover:bg-rose-500/20 hover:text-rose-300 rounded-xl transition-all hover:scale-105"
                  >
                    <DeleteSweepIcon sx={{ fontSize: 20 }} />
                  </button>
                </Tooltip>
              </>
            )}

            {connectionStatus !== 'blocked' && (
              <Tooltip title="Block user" arrow>
                <button
                  type="button"
                  onClick={() => setShowBlockDialog(true)}
                  className="p-2 text-sky-400 hover:bg-amber-500/20 hover:text-amber-300 rounded-xl transition-all hover:scale-105"
                >
                  <BlockIcon sx={{ fontSize: 19 }} />
                </button>
              </Tooltip>
            )}

            {/* Toggle 3rd pane on xl, open drawer on smaller screens */}
            <Tooltip title="Toggle Profile & Media Panel" arrow>
              <button
                type="button"
                onClick={() => {
                  if (window.innerWidth >= 1280) {
                    setShowRightPanel((prev) => !prev);
                  } else {
                    setOpenProfileDrawer(true);
                  }
                }}
                className={`p-2 rounded-xl transition-all hover:scale-105 ${
                  showRightPanel
                    ? 'text-sky-300 bg-sky-500/15 xl:bg-sky-500/20'
                    : 'text-sky-400 hover:bg-white/10'
                }`}
              >
                <InfoOutlinedIcon sx={{ fontSize: 20 }} />
              </button>
            </Tooltip>
          </div>
        </header>

        {/* 2. In-Chat Search Bar */}
        {showSearch && connectionStatus === 'accepted' && (
          <div className="px-4 py-2.5 bg-slate-950/55 backdrop-blur-xl border-b border-white/10 flex items-center justify-between text-xs z-10 animate-slide-up">
            <div className="flex items-center flex-1 max-w-md space-x-2">
              <SearchIcon sx={{ fontSize: 18 }} className="text-sky-400" />
              <input
                type="text"
                placeholder="Search in this chat..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentMatchIndex(0);
                }}
                autoFocus
                className="w-full bg-white/[0.08] border border-white/15 rounded-xl py-1.5 px-3 text-xs text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-sky-400/30"
              />
            </div>

            <div className="flex items-center space-x-2 ml-3">
              {searchQuery && (
                <span className="text-sky-300 font-semibold">
                  {searchMatches.length > 0
                    ? `${currentMatchIndex + 1} of ${searchMatches.length} matches`
                    : 'No matches'}
                </span>
              )}
              <button
                type="button"
                onClick={() => {
                  setShowSearch(false);
                  setSearchQuery('');
                }}
                className="p-1 text-white/50 hover:text-white rounded-lg hover:bg-white/10 transition-colors"
              >
                <CloseIcon sx={{ fontSize: 16 }} />
              </button>
            </div>
          </div>
        )}

        {/* 3. Messages Stream OR Invite Wall */}
        <div
          ref={chatContainerRef}
          onScroll={handleScroll}
          className="flex-1 min-h-0 overflow-y-auto px-3 sm:px-5 py-5 space-y-1"
        >
          {connectionStatus === 'checking' ? (
            <div className="flex flex-col items-center justify-center h-full text-white/50 space-y-2.5 animate-fade-in">
              <CircularProgress size={26} sx={{ color: '#ec4899' }} />
              <span className="text-xs font-medium">Checking connection...</span>
            </div>
          ) : connectionStatus === 'pending_sent' ? (
            /* INVITE PENDING STATE */
            <div className="flex flex-col items-center justify-center h-full text-center px-4 max-w-md mx-auto animate-fade-up">
              <div className="w-16 h-16 bg-amber-500/15 border border-amber-400/30 text-amber-300 rounded-3xl flex items-center justify-center mb-4 shadow-lg animate-float-slow">
                <HourglassEmptyIcon sx={{ fontSize: 32 }} />
              </div>
              <h3 className="text-lg font-extrabold text-white mb-1.5">
                Chat Invite Sent
              </h3>
              <p className="text-xs text-white/60 mb-5 leading-relaxed">
                You sent a chat invite to{' '}
                <strong className="text-white">{receiverHandle}</strong> ({receiverUniqueId}).
                As soon as they accept your invite, this 1-on-1 chat room will automatically unlock!
              </p>
              <div className="p-3.5 bg-white/[0.07] backdrop-blur-xl border border-white/12 rounded-2xl text-xs text-white/75 w-full flex items-center space-x-2.5 shadow-md">
                <LockOutlinedIcon sx={{ fontSize: 16 }} className="text-pink-400 shrink-0" />
                <span>Private invite protection: messages are locked until accepted.</span>
              </div>
            </div>
          ) : connectionStatus === 'pending_received' ? (
            /* INVITE RECEIVED STATE */
            <div className="flex flex-col items-center justify-center h-full text-center px-4 max-w-md mx-auto animate-fade-up">
              <div className="w-16 h-16 bg-purple-500/20 border border-purple-400/30 text-pink-300 rounded-3xl flex items-center justify-center mb-4 shadow-lg animate-float-slow">
                <WavingHandIcon sx={{ fontSize: 32 }} />
              </div>
              <h3 className="text-lg font-extrabold text-white mb-1.5">
                {receiverHandle} wants to chat
              </h3>
              <p className="text-xs text-white/80 bg-white/[0.08] border border-white/12 px-4 py-2.5 rounded-2xl mb-4 leading-relaxed italic backdrop-blur-md">
                &ldquo;{inviteData?.message || 'Sent you a chat invite'}&rdquo;
              </p>
              <p className="text-xs text-white/50 mb-6">
                Accepting will allow {receiverHandle} to send messages and see when you are active.
              </p>
              <div className="flex space-x-3 w-full">
                <button
                  type="button"
                  onClick={() => handleRespondInvite('accept')}
                  className="flex-1 py-3 px-4 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white rounded-2xl text-xs font-bold shadow-lg shadow-purple-500/30 hover:opacity-95 hover:-translate-y-0.5 transition-all"
                >
                  Accept Invite
                </button>
                <button
                  type="button"
                  onClick={() => handleRespondInvite('reject')}
                  className="py-3 px-5 bg-white/[0.08] border border-white/15 text-white/80 hover:text-rose-300 hover:bg-rose-500/20 rounded-2xl text-xs font-semibold transition-all"
                >
                  Decline
                </button>
              </div>
            </div>
          ) : connectionStatus === 'blocked' ? (
            /* BLOCKED STATE */
            <div className="flex flex-col items-center justify-center h-full text-center px-4 max-w-md mx-auto animate-fade-up">
              <div className="w-16 h-16 bg-amber-500/15 border border-amber-400/30 text-amber-300 rounded-3xl flex items-center justify-center mb-4 shadow-lg animate-float-slow">
                <BlockIcon sx={{ fontSize: 32 }} />
              </div>
              <h3 className="text-lg font-extrabold text-white mb-1.5">
                {inviteData?.isBlockedByMe ? `You blocked ${receiverHandle}` : 'Conversation Unavailable'}
              </h3>
              <p className="text-xs text-white/60 mb-6 leading-relaxed">
                {inviteData?.isBlockedByMe
                  ? `You won't receive messages or chat invites from ${receiverHandle} until you unblock them.`
                  : `You cannot send messages or invites to ${receiverHandle} right now.`}
              </p>
              {inviteData?.isBlockedByMe && (
                <button
                  type="button"
                  onClick={handleUnblockUser}
                  className="py-2.5 px-6 bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-400/35 text-emerald-200 rounded-2xl text-xs font-bold shadow-lg transition-all flex items-center space-x-2"
                >
                  <CheckCircleOutlineIcon sx={{ fontSize: 16 }} />
                  <span>Unblock {receiverHandle}</span>
                </button>
              )}
            </div>
          ) : connectionStatus === 'none' ? (
            /* NO CONNECTION STATE */
            <div className="flex flex-col items-center justify-center h-full text-center px-4 max-w-md mx-auto animate-fade-up">
              <div className="w-16 h-16 bg-white/[0.08] border border-white/15 text-pink-300 rounded-3xl flex items-center justify-center mb-4 shadow-lg backdrop-blur-xl animate-float-slow">
                <LockOutlinedIcon sx={{ fontSize: 32 }} />
              </div>
              <h3 className="text-lg font-extrabold text-white mb-1.5">
                Start a 1-on-1 Chat
              </h3>
              <p className="text-xs text-white/60 mb-6 leading-relaxed">
                To message <strong className="text-white">{receiverHandle}</strong> ({receiverUniqueId}),
                you must send a chat invite first. Once they accept, you can start messaging.
              </p>
              <button
                type="button"
                onClick={() => setInviteModalOpen(true)}
                className="py-3 px-6 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white rounded-2xl text-xs font-bold shadow-lg shadow-purple-500/30 hover:opacity-95 hover:-translate-y-0.5 transition-all flex items-center space-x-2"
              >
                <SendIcon sx={{ fontSize: 15 }} />
                <span>Send Chat Invite</span>
              </button>
            </div>
          ) : (
            /* ACCEPTED CHAT: MESSAGE STREAM */
            messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center px-4 py-16 animate-fade-up">
                <div className="w-16 h-16 bg-white/[0.08] rounded-3xl shadow-lg border border-white/15 backdrop-blur-xl flex items-center justify-center text-pink-300 mb-4 animate-float-slow">
                  <WavingHandIcon sx={{ fontSize: 32 }} />
                </div>
                <h3 className="text-base font-extrabold text-white">
                  You are connected!
                </h3>
                <p className="text-xs text-white/55 mt-1 max-w-xs">
                  Chat invite accepted. Say hello to {receiverHandle}!
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setInputMessage('Hello! 👋');
                  }}
                  className="mt-4 px-5 py-2 text-xs font-bold text-white bg-white/[0.1] hover:bg-white/[0.18] border border-white/15 rounded-full transition-all hover:scale-105"
                >
                  Say &ldquo;Hello! 👋&rdquo;
                </button>
              </div>
            ) : (
              groupedMessages.map((item, idx) => {
                if (item.type === 'date') {
                  return (
                    <div key={`date-${idx}`} className="flex justify-center my-4 animate-fade-in">
                      <span className="px-3.5 py-1 bg-black/30 backdrop-blur-md border border-white/10 rounded-full text-[11px] font-semibold text-white/60">
                        {item.label}
                      </span>
                    </div>
                  );
                }

                const msg = item.data;
                return (
                  <Message
                    key={msg._id || idx}
                    msg={msg}
                    isSender={msg.isSender}
                    currentUserId={senderId}
                    onReply={(m) => setReplyingTo(m)}
                    onReact={handleReact}
                    onDelete={handleDeleteMessage}
                    onImageClick={(url) => setLightboxImage(url)}
                  />
                );
              })
            )
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Floating Scroll to Bottom Button */}
        {showScrollBottom && connectionStatus === 'accepted' && (
          <button
            type="button"
            onClick={() => scrollToBottom('smooth')}
            className="absolute bottom-24 right-6 z-20 w-10 h-10 bg-slate-900/85 backdrop-blur-xl hover:bg-slate-800 text-pink-300 rounded-full shadow-xl border border-white/15 flex items-center justify-center transition-all hover:scale-110 animate-pop-in"
            title="Scroll to bottom"
          >
            <KeyboardArrowDownIcon />
            {newMessagesWhileScrolled > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-gradient-to-r from-indigo-500 to-pink-500 text-white rounded-full text-[10px] font-bold flex items-center justify-center shadow-sm">
                {newMessagesWhileScrolled}
              </span>
            )}
          </button>
        )}

        {/* Replying Banner */}
        {replyingTo && connectionStatus === 'accepted' && (
          <div className="px-4 py-2.5 bg-slate-950/60 backdrop-blur-xl border-t border-white/10 flex items-center justify-between text-xs z-10 animate-slide-up">
            <div className="flex items-center space-x-2 border-l-4 border-pink-400 pl-2.5 min-w-0">
              <div>
                <span className="font-bold text-pink-300 block">
                  Replying to {replyingTo.isSender ? 'yourself' : receiverHandle}
                </span>
                <p className="text-white/70 truncate max-w-sm">
                  {replyingTo.message ||
                    (replyingTo.messageType === 'image' ? '📷 Photo' : 'Attachment')}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setReplyingTo(null)}
              className="p-1 text-white/50 hover:text-white rounded-full hover:bg-white/10 transition-colors"
            >
              <CloseIcon sx={{ fontSize: 16 }} />
            </button>
          </div>
        )}

        {/* Image Preview Banner */}
        {selectedImage && connectionStatus === 'accepted' && (
          <div className="px-4 py-2.5 bg-slate-950/60 backdrop-blur-xl border-t border-white/10 flex items-center justify-between z-10 animate-slide-up">
            <div className="flex items-center space-x-3">
              <img
                src={selectedImage.preview}
                alt="Preview"
                className="w-14 h-14 object-cover rounded-2xl border border-white/15 shadow-md"
              />
              <div className="text-xs">
                <span className="font-semibold text-white block truncate max-w-[200px]">
                  {selectedImage.file?.name}
                </span>
                <span className="text-white/45">
                  {(selectedImage.file?.size / 1024).toFixed(1)} KB
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSelectedImage(null)}
              className="p-1.5 text-white/50 hover:text-rose-400 rounded-full hover:bg-rose-500/20 transition-colors"
              title="Remove attachment"
            >
              <CloseIcon sx={{ fontSize: 18 }} />
            </button>
          </div>
        )}

        {/* 4. Dark Glass Bottom Input Bar */}
        {connectionStatus === 'accepted' ? (
          <footer className="shrink-0 p-3 sm:px-4 sm:py-3.5 bg-slate-950/35 backdrop-blur-xl border-t border-white/10 z-10 relative">
            {showEmojiPicker && (
              <EmojiPicker
                onSelectEmoji={(emoji) => {
                  setInputMessage((prev) => prev + emoji);
                }}
                onSwitchToStickers={() => {
                  setShowEmojiPicker(false);
                  setShowStickerPicker(true);
                }}
                onClose={() => setShowEmojiPicker(false)}
              />
            )}

            {showStickerPicker && (
              <StickerPicker
                onSelectSticker={handleSendSticker}
                onSwitchToEmoji={() => {
                  setShowStickerPicker(false);
                  setShowEmojiPicker(true);
                }}
                onClose={() => setShowStickerPicker(false)}
              />
            )}

            {showAiAssistant && (
              <AiWritingAssistant
                currentMessage={inputMessage}
                onApply={(newMessage) => setInputMessage(newMessage)}
                onClose={() => setShowAiAssistant(false)}
              />
            )}

            {showAiReplies && (
              <AiReplySuggestions
                receiverId={receiverId}
                partnerHandle={receiverHandle}
                onSelectReply={(replyText) => setInputMessage(replyText)}
                onClose={() => setShowAiReplies(false)}
              />
            )}

            <input
              type="file"
              ref={fileInputRef}
              accept="image/*"
              className="hidden"
              onChange={handleImageSelect}
            />

            <form
              onSubmit={handleSendMessage}
              className="flex items-center space-x-1.5"
            >
              <Tooltip title="Add Emoji" arrow>
                <button
                  type="button"
                  onClick={() => {
                    setShowEmojiPicker(!showEmojiPicker);
                    setShowStickerPicker(false);
                    setShowAiAssistant(false);
                    setShowAiReplies(false);
                  }}
                  className={`p-2 rounded-xl transition-all ${
                    showEmojiPicker
                      ? 'text-rose-300 bg-rose-500/20'
                      : 'text-rose-400 hover:text-rose-300 hover:bg-white/10'
                  }`}
                >
                  <SentimentSatisfiedAltIcon sx={{ fontSize: 21 }} />
                </button>
              </Tooltip>

              <Tooltip title="Send Sticker" arrow>
                <button
                  type="button"
                  onClick={() => {
                    setShowStickerPicker(!showStickerPicker);
                    setShowEmojiPicker(false);
                    setShowAiAssistant(false);
                    setShowAiReplies(false);
                  }}
                  className={`p-2 rounded-xl transition-all ${
                    showStickerPicker
                      ? 'text-pink-300 bg-pink-500/20'
                      : 'text-rose-400 hover:text-pink-300 hover:bg-white/10'
                  }`}
                >
                  <StyleOutlinedIcon sx={{ fontSize: 21 }} />
                </button>
              </Tooltip>

              <Tooltip title="Attach photo" arrow>
                <button
                  type="button"
                  onClick={() => {
                    fileInputRef.current?.click();
                    setShowAiAssistant(false);
                    setShowAiReplies(false);
                    setShowEmojiPicker(false);
                    setShowStickerPicker(false);
                  }}
                  className="p-2 text-rose-400 hover:text-rose-300 hover:bg-white/10 rounded-xl transition-all"
                >
                  <AttachFileIcon sx={{ fontSize: 21 }} />
                </button>
              </Tooltip>

              {/* Translucent Pill Input */}
              <div className="flex-1 flex items-center bg-white/[0.08] hover:bg-white/[0.11] focus-within:bg-white/[0.13] focus-within:ring-2 focus-within:ring-pink-400/30 border border-white/10 rounded-full px-3.5 py-0.5 transition-all duration-200">
                <input
                  type="text"
                  className={`flex-1 bg-transparent text-white placeholder-white/40 border-0 focus:outline-none focus:ring-0 transition-all ${
                    inputEmojiMode === 'only'
                      ? 'py-1 text-[22px] leading-tight'
                      : inputEmojiMode === 'mixed'
                      ? 'py-1.5 text-base leading-normal'
                      : 'py-2 text-sm leading-normal'
                  }`}
                  placeholder={
                    selectedImage
                      ? 'Add an optional caption...'
                      : 'Aa'
                  }
                  value={inputMessage}
                  onChange={handleInputChange}
                  onKeyDown={handleKeyDown}
                />

                <Tooltip title="AI Writing Assistant (Grammar & Rewrite)" arrow>
                  <button
                    type="button"
                    onClick={() => {
                      setShowAiAssistant((prev) => !prev);
                      setShowAiReplies(false);
                      setShowEmojiPicker(false);
                      setShowStickerPicker(false);
                    }}
                    className={`p-1.5 rounded-full transition-all ${
                      showAiAssistant
                        ? 'text-pink-300 bg-pink-500/20'
                        : 'text-white/50 hover:text-pink-300 hover:bg-white/10'
                    }`}
                  >
                    <AutoAwesomeIcon sx={{ fontSize: 18 }} />
                  </button>
                </Tooltip>

                <Tooltip title="AI Reply Suggestions (Gemini Context)" arrow>
                  <button
                    type="button"
                    onClick={() => {
                      setShowAiReplies((prev) => !prev);
                      setShowAiAssistant(false);
                      setShowEmojiPicker(false);
                      setShowStickerPicker(false);
                    }}
                    className={`p-1.5 rounded-full transition-all ${
                      showAiReplies
                        ? 'text-sky-300 bg-sky-500/20'
                        : 'text-white/50 hover:text-sky-300 hover:bg-white/10'
                    }`}
                  >
                    <QuickreplyOutlinedIcon sx={{ fontSize: 18 }} />
                  </button>
                </Tooltip>
              </div>

              <button
                type="submit"
                disabled={(!inputMessage.trim() && !selectedImage) || isUploading}
                className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-200 ${
                  (inputMessage.trim() || selectedImage) && !isUploading
                    ? 'bg-gradient-to-r from-indigo-500 via-purple-500 to-rose-500 text-white shadow-lg shadow-rose-500/30 hover:scale-105 active:scale-95'
                    : 'bg-white/[0.08] text-white/30 cursor-not-allowed'
                }`}
              >
                {isUploading ? (
                  <CircularProgress size={18} sx={{ color: 'white' }} />
                ) : (
                  <SendIcon sx={{ fontSize: 18 }} />
                )}
              </button>
            </form>
          </footer>
        ) : connectionStatus === 'pending_received' ? (
          <footer className="p-3.5 bg-slate-950/45 backdrop-blur-xl border-t border-white/10 flex items-center justify-between z-10">
            <span className="text-xs text-white/70">
              Accept invite from <strong className="text-white">{receiverHandle}</strong> to start chatting.
            </span>
            <div className="flex space-x-2">
              <button
                type="button"
                onClick={() => handleRespondInvite('accept')}
                className="py-2 px-4 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white rounded-xl text-xs font-bold shadow-md hover:opacity-95 transition-opacity"
              >
                Accept
              </button>
              <button
                type="button"
                onClick={() => handleRespondInvite('reject')}
                className="py-2 px-3.5 bg-white/[0.08] text-white/75 hover:text-rose-300 hover:bg-rose-500/20 rounded-xl text-xs font-semibold transition-colors"
              >
                Decline
              </button>
            </div>
          </footer>
        ) : null}
      </div>

      {/* 3RD PANE: Docked Dark Glass Right Info & Shared Media Panel on Desktop */}
      {showRightPanel && (
        <aside className="hidden xl:flex xl:w-[295px] 2xl:w-[315px] shrink-0 h-full min-h-0 overflow-hidden glass-sidebar border-l border-white/10">
          <ProfileUI
            profile={receiver}
            onClearChat={() => setShowClearDialog(true)}
            isCurrentAuthUser={false}
            sharedImages={sharedImages}
            onImageClick={(url) => setLightboxImage(url)}
            connectionStatus={connectionStatus}
            isBlockedByMe={Boolean(inviteData?.isBlockedByMe)}
            onBlockUser={() => setShowBlockDialog(true)}
            onUnblockUser={handleUnblockUser}
          />
        </aside>
      )}

      {/* 5. Profile Drawer (Mobile / Tablet / Smaller Desktop) */}
      <Drawer
        PaperProps={{
          sx: {
            width: { xs: '88%', sm: '360px' },
            backgroundColor: 'rgba(13, 16, 30, 0.92)',
            backdropFilter: 'blur(24px)',
            color: '#fff',
            borderLeft: '1px solid rgba(255,255,255,0.12)',
          },
        }}
        anchor="right"
        open={openProfileDrawer}
        onClose={() => setOpenProfileDrawer(false)}
      >
        <ProfileUI
          profile={receiver}
          onClearChat={() => setShowClearDialog(true)}
          isCurrentAuthUser={false}
          sharedImages={sharedImages}
          onImageClick={(url) => setLightboxImage(url)}
          connectionStatus={connectionStatus}
          isBlockedByMe={Boolean(inviteData?.isBlockedByMe)}
          onBlockUser={() => setShowBlockDialog(true)}
          onUnblockUser={handleUnblockUser}
        />
      </Drawer>

      {/* 6. Lightbox Fullscreen Modal */}
      {lightboxImage && (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in"
          onClick={() => setLightboxImage(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxImage(null)}
            className="absolute top-4 right-4 text-white hover:text-white/75 p-2.5 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
          >
            <CloseIcon sx={{ fontSize: 24 }} />
          </button>
          <img
            src={lightboxImage}
            alt="Fullscreen view"
            className="max-h-[90vh] max-w-[90vw] object-contain rounded-2xl shadow-2xl animate-pop-in"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}

      {/* 7. Clear Chat Dialog */}
      <Dialog
        open={showClearDialog}
        onClose={() => setShowClearDialog(false)}
        PaperProps={{
          sx: {
            borderRadius: 4,
            p: 1,
            backgroundColor: 'rgba(17, 20, 38, 0.95)',
            backdropFilter: 'blur(24px)',
            color: '#fff',
            border: '1px solid rgba(255,255,255,0.14)',
          },
        }}
      >
        <DialogTitle className="font-bold text-white">
          Delete Chat for Both Sides?
        </DialogTitle>
        <DialogContent>
          <p className="text-sm text-white/70">
            This will permanently delete all messages in this chat for both you and {receiverHandle}. This action cannot be undone.
          </p>
        </DialogContent>
        <DialogActions className="px-4 pb-3">
          <MuiButton
            onClick={() => setShowClearDialog(false)}
            sx={{ textTransform: 'none', color: 'rgba(255,255,255,0.6)', borderRadius: 2.5 }}
          >
            Cancel
          </MuiButton>
          <MuiButton
            onClick={handleConfirmClearChat}
            variant="contained"
            color="error"
            sx={{ textTransform: 'none', borderRadius: 2.5, fontWeight: 700 }}
          >
            Delete for Both
          </MuiButton>
        </DialogActions>
      </Dialog>

      {/* Block User Confirmation Dialog */}
      <Dialog
        open={showBlockDialog}
        onClose={() => setShowBlockDialog(false)}
        PaperProps={{
          sx: {
            borderRadius: 4,
            p: 1,
            maxWidth: 420,
            backgroundColor: 'rgba(17, 20, 38, 0.95)',
            backdropFilter: 'blur(24px)',
            color: '#fff',
            border: '1px solid rgba(255,255,255,0.14)',
          },
        }}
      >
        <DialogTitle className="font-bold text-white">
          Block {receiverHandle}?
        </DialogTitle>
        <DialogContent>
          <p className="text-sm text-white/70 leading-relaxed">
            Blocked users cannot send you messages or chat invites. You can unblock {receiverHandle} anytime from the Requests tab or Discover list.
          </p>
        </DialogContent>
        <DialogActions className="px-4 pb-3">
          <MuiButton
            onClick={() => setShowBlockDialog(false)}
            sx={{ textTransform: 'none', color: 'rgba(255,255,255,0.6)', borderRadius: 2.5 }}
          >
            Cancel
          </MuiButton>
          <MuiButton
            onClick={handleConfirmBlockUser}
            variant="contained"
            color="warning"
            disabled={isBlocking}
            sx={{ textTransform: 'none', borderRadius: 2.5, fontWeight: 700 }}
          >
            {isBlocking ? <CircularProgress size={16} sx={{ color: 'white' }} /> : 'Block User'}
          </MuiButton>
        </DialogActions>
      </Dialog>

      {/* 8. Delete Message Dialog */}
      <Dialog
        open={Boolean(deleteDialogData)}
        onClose={() => setDeleteDialogData(null)}
        PaperProps={{
          sx: {
            borderRadius: 4,
            p: 1,
            backgroundColor: 'rgba(17, 20, 38, 0.95)',
            backdropFilter: 'blur(24px)',
            color: '#fff',
            border: '1px solid rgba(255,255,255,0.14)',
          },
        }}
      >
        <DialogTitle className="font-bold text-white">
          Delete Message?
        </DialogTitle>
        <DialogContent>
          <p className="text-sm text-white/70">
            Do you want to delete this message?
          </p>
        </DialogContent>
        <DialogActions className="px-4 pb-3 flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2">
          <MuiButton
            onClick={() => setDeleteDialogData(null)}
            sx={{ textTransform: 'none', color: 'rgba(255,255,255,0.6)', borderRadius: 2.5 }}
          >
            Cancel
          </MuiButton>
          <MuiButton
            onClick={() => confirmDeleteMessage(false)}
            variant="outlined"
            sx={{
              textTransform: 'none',
              borderRadius: 2.5,
              color: '#fff',
              borderColor: 'rgba(255,255,255,0.25)',
            }}
          >
            Delete for Me
          </MuiButton>
          {deleteDialogData?.message?.isSender && (
            <MuiButton
              onClick={() => confirmDeleteMessage(true)}
              variant="contained"
              color="error"
              sx={{ textTransform: 'none', borderRadius: 2.5, fontWeight: 700 }}
            >
              Delete for Everyone
            </MuiButton>
          )}
        </DialogActions>
      </Dialog>

      {/* 9. Send Chat Invite Modal */}
      <Dialog
        open={inviteModalOpen}
        onClose={() => setInviteModalOpen(false)}
        PaperProps={{
          sx: {
            borderRadius: 4,
            p: 1,
            maxWidth: 420,
            backgroundColor: 'rgba(17, 20, 38, 0.95)',
            backdropFilter: 'blur(24px)',
            color: '#fff',
            border: '1px solid rgba(255,255,255,0.14)',
          },
        }}
      >
        <DialogTitle className="font-bold text-white pb-1">
          Send Chat Invite
        </DialogTitle>
        <DialogContent>
          <p className="text-xs text-white/60 mb-3 leading-relaxed">
            In private messaging, you can chat once{' '}
            <strong className="text-white">{receiverHandle}</strong> accepts your invite.
          </p>
          <div className="mb-2">
            <label className="text-xs font-semibold text-white/75 block mb-1.5">
              Introduction note (optional)
            </label>
            <textarea
              rows={3}
              value={inviteNote}
              onChange={(e) => setInviteNote(e.target.value)}
              placeholder="Write a friendly note..."
              className="w-full text-sm text-white placeholder-white/35 bg-white/[0.07] border border-white/15 rounded-2xl p-3 focus:outline-none focus:ring-2 focus:ring-purple-500/30 focus:border-pink-400/60 transition-all"
            />
          </div>
        </DialogContent>
        <DialogActions className="px-4 pb-3">
          <MuiButton
            onClick={() => setInviteModalOpen(false)}
            sx={{ textTransform: 'none', color: 'rgba(255,255,255,0.6)', borderRadius: 2.5 }}
          >
            Cancel
          </MuiButton>
          <MuiButton
            onClick={handleSendInvite}
            variant="contained"
            disabled={isSendingInvite}
            sx={{
              textTransform: 'none',
              borderRadius: 2.5,
              px: 2.5,
              fontWeight: 700,
              background: 'linear-gradient(to right, #6366f1, #a855f7, #ec4899)',
            }}
          >
            {isSendingInvite ? <CircularProgress size={16} sx={{ color: 'white' }} /> : 'Send Invite'}
          </MuiButton>
        </DialogActions>
      </Dialog>
    </div>
  );
};

export default Chat;
