import React, { useState } from 'react';
import DoneIcon from '@mui/icons-material/Done';
import DoneAllIcon from '@mui/icons-material/DoneAll';
import ReplyIcon from '@mui/icons-material/Reply';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import { Tooltip } from '@mui/material';
import { QUICK_REACTIONS } from '../component/custom/EmojiPicker';
import { getStickerById, StickerGraphic } from '../component/custom/StickerPicker';

const EMOJI_SEGMENT_REGEX = /(\p{Extended_Pictographic}(?:\u200d\p{Extended_Pictographic}|\ufe0f|\u20e3)*)/gu;

const isOnlyEmojis = (text = '') => {
  const trimmed = text.trim();
  if (!trimmed) return false;
  const stripped = trimmed.replace(EMOJI_SEGMENT_REGEX, '').replace(/\s+/g, '');
  if (stripped.length > 0) return false;
  const matches = trimmed.match(EMOJI_SEGMENT_REGEX);
  return Boolean(matches && matches.length > 0 && matches.length <= 8);
};

const renderMessageText = (text) => {
  if (!text) return null;
  if (isOnlyEmojis(text)) {
    return (
      <p className="text-[26px] leading-snug tracking-wide whitespace-pre-wrap break-words select-text py-0.5">
        {text.trim()}
      </p>
    );
  }

  const parts = text.split(EMOJI_SEGMENT_REGEX);
  return (
    <p className="text-sm leading-relaxed whitespace-pre-wrap break-words select-text font-normal">
      {parts.map((part, idx) =>
        idx % 2 === 1 ? (
          <span
            key={idx}
            className="inline-block text-[18px] leading-none align-[-2px] mx-[1px]"
          >
            {part}
          </span>
        ) : (
          part
        )
      )}
    </p>
  );
};

const Message = ({
  msg,
  isSender,
  onReply,
  onReact,
  onDelete,
  onImageClick,
  currentUserId,
}) => {
  const [copied, setCopied] = useState(false);
  const [showActions, setShowActions] = useState(false);

  const {
    _id,
    message,
    messageType,
    fileUrl,
    fileName,
    replyTo,
    reactions = [],
    status = 'sent',
    time,
    avatar,
    username,
    name,
    deletedForEveryone,
  } = msg;

  const isRemoteSticker =
    messageType === 'sticker' &&
    !deletedForEveryone &&
    typeof fileUrl === 'string' &&
    (fileUrl.startsWith('http://') || fileUrl.startsWith('https://'));

  const stickerObj =
    messageType === 'sticker' && !deletedForEveryone && !isRemoteSticker
      ? getStickerById(fileName || fileUrl)
      : null;

  const isStickerMessage = isRemoteSticker || Boolean(stickerObj);

  const displayHandle = username ? `@${username.replace(/^@/, '')}` : (name || 'User');

  const handleCopy = () => {
    if (message) {
      navigator.clipboard.writeText(message);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  // Group reactions by emoji: { '❤️': count, '👍': count }
  const reactionCounts = reactions.reduce((acc, r) => {
    acc[r.emoji] = (acc[r.emoji] || 0) + 1;
    return acc;
  }, {});

  const hasUserReacted = (emoji) => {
    return reactions.some(
      (r) => r.emoji === emoji && String(r.userId) === String(currentUserId)
    );
  };

  return (
    <div
      className={`group relative flex items-end mb-3 px-2 ${
        isSender ? 'justify-end animate-msg-right' : 'justify-start animate-msg-left'
      }`}
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => setShowActions(false)}
    >
      {/* Receiver Avatar */}
      {!isSender && (
        <img
          src={
            avatar ||
            `https://ui-avatars.com/api/?background=6366f1&color=fff&size=128&rounded=true&name=${encodeURIComponent(displayHandle)}`
          }
          alt={displayHandle}
          className="w-8 h-8 rounded-full mr-2.5 mb-1 object-cover shadow-md ring-1 ring-white/20"
        />
      )}

      {/* Main Message Column */}
      <div
        className={`relative max-w-[85%] sm:max-w-md md:max-w-lg flex flex-col ${
          isSender ? 'items-end' : 'items-start'
        }`}
      >
        {/* Floating Dark Glass Quick Action Bar */}
        <div
          className={`absolute -top-10 z-20 transition-all duration-200 flex items-center bg-slate-900/90 backdrop-blur-xl border border-white/15 shadow-xl shadow-black/40 rounded-full px-2 py-1 space-x-1 ${
            showActions
              ? 'opacity-100 translate-y-0 pointer-events-auto'
              : 'opacity-0 translate-y-1 pointer-events-none'
          } ${isSender ? 'right-0' : 'left-0'}`}
        >
          {/* Quick Reaction Emojis */}
          <div className="flex items-center space-x-0.5 border-r border-white/15 pr-1.5 mr-0.5">
            {QUICK_REACTIONS.slice(0, 4).map((emoji) => (
              <button
                key={emoji}
                type="button"
                onClick={() => onReact && onReact(_id, emoji)}
                className={`text-base p-1 rounded-full hover:scale-125 transition-transform ${
                  hasUserReacted(emoji) ? 'bg-white/20' : 'hover:bg-white/10'
                }`}
              >
                {emoji}
              </button>
            ))}
          </div>

          <Tooltip title="Reply" arrow>
            <button
              type="button"
              onClick={() => onReply && onReply(msg)}
              className="p-1 text-white/70 hover:text-sky-300 rounded-full hover:bg-white/10 transition-colors"
            >
              <ReplyIcon sx={{ fontSize: 16 }} />
            </button>
          </Tooltip>

          {message && messageType !== 'sticker' && !deletedForEveryone && (
            <Tooltip title={copied ? 'Copied!' : 'Copy'} arrow>
              <button
                type="button"
                onClick={handleCopy}
                className="p-1 text-white/70 hover:text-sky-300 rounded-full hover:bg-white/10 transition-colors"
              >
                <ContentCopyIcon sx={{ fontSize: 15 }} />
              </button>
            </Tooltip>
          )}

          <Tooltip title="Delete" arrow>
            <button
              type="button"
              onClick={() => onDelete && onDelete(msg)}
              className="p-1 text-white/70 hover:text-rose-400 rounded-full hover:bg-rose-500/20 transition-colors"
            >
              <DeleteOutlineIcon sx={{ fontSize: 16 }} />
            </button>
          </Tooltip>
        </div>

        {/* Message Bubble OR Floating Sticker */}
        {isStickerMessage ? (
          <div className={`relative py-1 px-1 flex flex-col ${isSender ? 'items-end' : 'items-start'}`}>
            {replyTo && replyTo.message && (
              <div
                className={`mb-2 p-2.5 rounded-xl text-xs border-l-4 max-w-xs backdrop-blur-md ${
                  isSender
                    ? 'bg-white/15 border-white/80 text-white/95'
                    : 'bg-white/10 border-pink-400 text-white/90'
                }`}
              >
                <span className="font-bold block truncate">
                  {replyTo.senderName || 'Original Message'}
                </span>
                <p className="line-clamp-2 opacity-85">{replyTo.message}</p>
              </div>
            )}

            <div className="relative animate-pop-in">
              {isRemoteSticker ? (
                <img
                  src={fileUrl}
                  alt={message || 'Sticker'}
                  className="w-36 h-36 sm:w-40 sm:h-40 object-contain drop-shadow-[0_8px_18px_rgba(0,0,0,0.45)] select-none"
                  loading="lazy"
                />
              ) : (
                <StickerGraphic sticker={stickerObj} size="lg" />
              )}
              <div
                className={`mt-0.5 inline-flex items-center space-x-1 px-2 py-0.5 rounded-full bg-black/45 backdrop-blur-md text-[10px] border border-white/10 ${
                  isSender ? 'text-white/85 float-right' : 'text-white/70 float-left'
                }`}
              >
                <span>{time}</span>
                {isSender && (
                  <span className="flex items-center ml-0.5">
                    {status === 'read' ? (
                      <DoneAllIcon sx={{ fontSize: 13 }} className="text-sky-300 font-bold" />
                    ) : status === 'delivered' ? (
                      <DoneAllIcon sx={{ fontSize: 13 }} className="text-white/80" />
                    ) : (
                      <DoneIcon sx={{ fontSize: 12 }} className="text-white/80" />
                    )}
                  </span>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div
            className={`relative px-4 py-2.5 rounded-2xl transition-all duration-150 ${
              isSender
                ? 'bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white rounded-br-sm shadow-lg shadow-purple-500/25'
                : 'bg-white/[0.11] backdrop-blur-md text-white/95 border border-white/10 rounded-bl-sm shadow-md shadow-black/15'
            } ${
              deletedForEveryone
                ? 'italic opacity-70 !bg-white/[0.05] !text-white/50 border !border-white/10 !shadow-none'
                : ''
            }`}
          >
            {/* Quoted Reply Preview */}
            {replyTo && replyTo.message && (
              <div
                className={`mb-2 p-2.5 rounded-xl text-xs border-l-4 ${
                  isSender
                    ? 'bg-black/20 border-white/80 text-white/90'
                    : 'bg-black/25 border-pink-400 text-white/85'
                }`}
              >
                <span className="font-bold block truncate">
                  {replyTo.senderName || 'Original Message'}
                </span>
                <p className="line-clamp-2 opacity-85">{replyTo.message}</p>
              </div>
            )}

            {/* Image Attachment */}
            {messageType === 'image' && fileUrl && !deletedForEveryone && (
              <div className="mb-2 overflow-hidden rounded-xl">
                <img
                  src={fileUrl}
                  alt="Shared attachment"
                  className="max-h-64 sm:max-h-80 w-full object-cover rounded-xl cursor-pointer hover:opacity-95 hover:scale-[1.01] transition-all duration-200"
                  onClick={() => onImageClick && onImageClick(fileUrl)}
                  loading="lazy"
                />
              </div>
            )}

            {/* Message Text */}
            {deletedForEveryone ? (
              <div className="flex items-center space-x-1.5 text-xs sm:text-sm py-0.5">
                <span>🚫 This message was deleted</span>
              </div>
            ) : (
              renderMessageText(message)
            )}

            {/* Timestamp and Status Checkmarks */}
            <div
              className={`flex items-center justify-end space-x-1 mt-1 text-[10px] sm:text-[11px] ${
                isSender ? 'text-white/75' : 'text-white/45'
              }`}
            >
              <span>{time}</span>

              {isSender && !deletedForEveryone && (
                <span className="flex items-center ml-0.5">
                  {status === 'read' ? (
                    <DoneAllIcon sx={{ fontSize: 14 }} className="text-sky-300 font-bold" />
                  ) : status === 'delivered' ? (
                    <DoneAllIcon sx={{ fontSize: 14 }} className="text-white/75" />
                  ) : (
                    <DoneIcon sx={{ fontSize: 13 }} className="text-white/75" />
                  )}
                </span>
              )}
            </div>
          </div>
        )}

        {/* Reaction Badges */}
        {Object.keys(reactionCounts).length > 0 && (
          <div
            className={`flex flex-wrap gap-1 mt-1 z-10 animate-pop-in ${
              isSender ? 'justify-end mr-1' : 'justify-start ml-1'
            }`}
          >
            {Object.entries(reactionCounts).map(([emoji, count]) => (
              <button
                key={emoji}
                type="button"
                onClick={() => onReact && onReact(_id, emoji)}
                className={`inline-flex items-center px-2 py-0.5 rounded-full text-sm shadow-sm border backdrop-blur-md transition-all hover:scale-110 ${
                  hasUserReacted(emoji)
                    ? 'bg-purple-500/30 border-pink-400/50 text-white font-semibold'
                    : 'bg-slate-900/70 border-white/15 text-white/90'
                }`}
              >
                <span className="leading-none">{emoji}</span>
                {count > 1 && <span className="ml-1 text-[10px] font-bold">{count}</span>}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Message;
