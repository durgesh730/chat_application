import React, { useState } from 'react';
import TagIcon from '@mui/icons-material/Tag';
import FingerprintIcon from '@mui/icons-material/Fingerprint';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import CheckIcon from '@mui/icons-material/Check';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import PhotoLibraryOutlinedIcon from '@mui/icons-material/PhotoLibraryOutlined';
import BlockIcon from '@mui/icons-material/Block';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import { useSocket } from '../../../context/SocketContext';

const ProfileUI = ({
  profile,
  onClearChat,
  isCurrentAuthUser = false,
  sharedImages = [],
  onImageClick,
  connectionStatus,
  isBlockedByMe = false,
  onBlockUser,
  onUnblockUser,
}) => {
  const { isUserOnline } = useSocket();
  const [copiedField, setCopiedField] = useState(null);
  const [openSection, setOpenSection] = useState({
    details: true,
    privacy: false,
    photos: true,
  });
  const online = profile?._id ? isUserOnline(profile._id) : false;

  if (!profile) return null;

  const displayHandle = profile.username
    ? `@${profile.username.replace(/^@/, '')}`
    : `@user_${profile._id ? String(profile._id).slice(-6) : 'anonymous'}`;

  const displayUniqueId =
    profile.uniqueId || (profile._id ? `u_${String(profile._id).slice(-8)}` : 'ID-Unknown');

  const handleCopy = (field, text) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 1800);
  };

  const toggleSection = (key) => {
    setOpenSection((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="w-full h-full min-h-0 bg-transparent text-white flex flex-col overflow-hidden select-none animate-fade-in">
      {/* Centered Avatar & Active Status (3rd Pane Style) */}
      <div className="shrink-0 px-5 pt-6 pb-5 border-b border-white/10 flex flex-col items-center text-center">
        <div className="relative mb-3">
          <img
            className="w-20 h-20 object-cover rounded-full shadow-2xl ring-2 ring-white/20"
            src={
              profile.profile_image ||
              `https://ui-avatars.com/api/?background=6366f1&color=fff&size=128&rounded=true&name=${encodeURIComponent(displayHandle)}`
            }
            alt={displayHandle}
          />
          <span
            className={`absolute bottom-1 right-1 w-5 h-5 rounded-full border-2 border-[#121526] ${
              online ? 'bg-emerald-400 ring-4 ring-emerald-400/20' : 'bg-slate-500'
            }`}
            title={online ? 'Online' : 'Offline'}
          />
        </div>

        <h2 className="text-base font-extrabold tracking-tight text-white">{displayHandle}</h2>
        <span className={`text-xs mt-1 font-medium ${online ? 'text-emerald-400' : 'text-white/45'}`}>
          {online ? 'Active now' : 'Offline'}
        </span>
        <span className="text-[11px] font-mono text-white/35 mt-0.5">{displayUniqueId}</span>
      </div>

      {/* Accordion Sections */}
      <div className="px-4 py-4 space-y-2 flex-1 min-h-0 overflow-y-auto">
        {/* Section 1: User Identifier */}
        <div className="rounded-2xl bg-white/[0.04] border border-white/10 overflow-hidden">
          <button
            type="button"
            onClick={() => toggleSection('details')}
            className="w-full px-3.5 py-3 flex items-center justify-between text-xs font-bold text-white/90 hover:bg-white/[0.05] transition-colors"
          >
            <span>User Identifier</span>
            <ExpandMoreIcon
              sx={{ fontSize: 18 }}
              className={`text-white/50 transition-transform duration-200 ${
                openSection.details ? 'rotate-180' : ''
              }`}
            />
          </button>

          {openSection.details && (
            <div className="px-3 pb-3 space-y-2 animate-fade-in">
              {/* Username Handle */}
              <div className="flex items-center justify-between p-2.5 bg-white/[0.06] border border-white/10 rounded-xl">
                <div className="flex items-center space-x-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-sky-500/20 text-sky-300 flex items-center justify-center shrink-0">
                    <TagIcon sx={{ fontSize: 16 }} />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[10px] text-white/45 block">Username</span>
                    <span className="text-xs font-bold text-white truncate block">
                      {displayHandle}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy('handle', displayHandle)}
                  className="p-1.5 rounded-lg text-white/45 hover:text-white hover:bg-white/10 transition-all"
                  title="Copy username"
                >
                  {copiedField === 'handle' ? (
                    <CheckIcon sx={{ fontSize: 15 }} className="text-emerald-400" />
                  ) : (
                    <ContentCopyIcon sx={{ fontSize: 14 }} />
                  )}
                </button>
              </div>

              {/* Unique ID */}
              <div className="flex items-center justify-between p-2.5 bg-white/[0.06] border border-white/10 rounded-xl">
                <div className="flex items-center space-x-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-purple-500/20 text-purple-300 flex items-center justify-center shrink-0">
                    <FingerprintIcon sx={{ fontSize: 16 }} />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[10px] text-white/45 block">Unique User ID</span>
                    <span className="text-xs font-mono font-semibold text-white/90 truncate block">
                      {displayUniqueId}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy('uid', displayUniqueId)}
                  className="p-1.5 rounded-lg text-white/45 hover:text-white hover:bg-white/10 transition-all"
                  title="Copy Unique ID"
                >
                  {copiedField === 'uid' ? (
                    <CheckIcon sx={{ fontSize: 15 }} className="text-emerald-400" />
                  ) : (
                    <ContentCopyIcon sx={{ fontSize: 14 }} />
                  )}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Section 2: Privacy & Status */}
        <div className="rounded-2xl bg-white/[0.04] border border-white/10 overflow-hidden">
          <button
            type="button"
            onClick={() => toggleSection('privacy')}
            className="w-full px-3.5 py-3 flex items-center justify-between text-xs font-bold text-white/90 hover:bg-white/[0.05] transition-colors"
          >
            <span>Privacy &amp; Status</span>
            <ExpandMoreIcon
              sx={{ fontSize: 18 }}
              className={`text-white/50 transition-transform duration-200 ${
                openSection.privacy ? 'rotate-180' : ''
              }`}
            />
          </button>

          {openSection.privacy && (
            <div className="px-3 pb-3 space-y-2 animate-fade-in">
              {!isCurrentAuthUser ? (
                <div className="flex items-center space-x-2.5 p-2.5 bg-white/[0.05] border border-white/10 rounded-xl">
                  <div className="w-8 h-8 rounded-lg bg-white/10 text-white/60 flex items-center justify-center shrink-0">
                    <LockOutlinedIcon sx={{ fontSize: 16 }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className="text-[10px] text-white/45 block">Privacy Protected</span>
                    <span className="text-[11px] text-white/75 leading-snug block">
                      Email and personal details are strictly private
                    </span>
                  </div>
                </div>
              ) : (
                <div className="flex items-center space-x-2.5 p-2.5 bg-white/[0.05] border border-white/10 rounded-xl">
                  <div className="w-8 h-8 rounded-lg bg-indigo-500/20 text-indigo-300 flex items-center justify-center shrink-0">
                    <EmailOutlinedIcon sx={{ fontSize: 16 }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className="text-[10px] text-white/45 block">My Email (Private)</span>
                    <span className="text-xs font-semibold text-white truncate block">
                      {profile.email || 'Not provided'}
                    </span>
                  </div>
                </div>
              )}

              <div className="flex items-center space-x-2.5 p-2.5 bg-white/[0.05] border border-white/10 rounded-xl">
                <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-300 flex items-center justify-center shrink-0">
                  <CheckCircleIcon sx={{ fontSize: 16 }} />
                </div>
                <div className="flex-1 min-w-0">
                  <span className="text-[10px] text-white/45 block">Connection</span>
                  <span className="text-xs font-semibold text-white/90 truncate block">
                    {isCurrentAuthUser ? 'Active Account' : 'Accepted Chat Connection'}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Section 3: Shared Photos */}
        {!isCurrentAuthUser && (
          <div className="rounded-2xl bg-white/[0.04] border border-white/10 overflow-hidden">
            <button
              type="button"
              onClick={() => toggleSection('photos')}
              className="w-full px-3.5 py-3 flex items-center justify-between text-xs font-bold text-white/90 hover:bg-white/[0.05] transition-colors"
            >
              <span className="flex items-center gap-1.5">
                <span>Shared photos</span>
                {sharedImages.length > 0 && (
                  <span className="text-[10px] text-white/45 font-medium">
                    ({sharedImages.length})
                  </span>
                )}
              </span>
              <ExpandMoreIcon
                sx={{ fontSize: 18 }}
                className={`text-white/50 transition-transform duration-200 ${
                  openSection.photos ? 'rotate-180' : ''
                }`}
              />
            </button>

            {openSection.photos && (
              <div className="px-3 pb-3 animate-fade-in">
                {sharedImages.length === 0 ? (
                  <div className="py-4 text-center text-[11px] text-white/40 flex flex-col items-center gap-1">
                    <PhotoLibraryOutlinedIcon sx={{ fontSize: 20 }} className="text-white/30" />
                    <span>No shared photos yet</span>
                  </div>
                ) : (
                  <div className="grid grid-cols-3 gap-1.5">
                    {sharedImages.slice(-6).reverse().map((imgMsg, i) => (
                      <button
                        key={imgMsg._id || i}
                        type="button"
                        onClick={() => onImageClick && onImageClick(imgMsg.fileUrl)}
                        className="aspect-square rounded-xl overflow-hidden border border-white/10 hover:border-pink-400/60 transition-all hover:scale-105"
                      >
                        <img
                          src={imgMsg.fileUrl}
                          alt="Shared media"
                          className="w-full h-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Block / Unblock & Delete Chat for Both Footer */}
      {!isCurrentAuthUser && (onClearChat || onBlockUser || onUnblockUser) && (
        <div className="shrink-0 p-4 border-t border-white/10 space-y-2">
          {connectionStatus === 'blocked' ? (
            isBlockedByMe && onUnblockUser ? (
              <button
                type="button"
                onClick={onUnblockUser}
                className="w-full flex items-center justify-center space-x-2 py-2.5 px-4 text-xs font-semibold text-emerald-300 hover:text-white bg-emerald-500/15 hover:bg-emerald-500/30 border border-emerald-400/25 rounded-xl transition-all"
              >
                <CheckCircleOutlineIcon sx={{ fontSize: 17 }} />
                <span>Unblock User</span>
              </button>
            ) : null
          ) : (
            onBlockUser && (
              <button
                type="button"
                onClick={onBlockUser}
                className="w-full flex items-center justify-center space-x-2 py-2.5 px-4 text-xs font-semibold text-amber-300 hover:text-white bg-amber-500/15 hover:bg-amber-500/30 border border-amber-400/25 rounded-xl transition-all"
              >
                <BlockIcon sx={{ fontSize: 16 }} />
                <span>Block User</span>
              </button>
            )
          )}

          {onClearChat && (
            <button
              type="button"
              onClick={onClearChat}
              className="w-full flex items-center justify-center space-x-2 py-2.5 px-4 text-xs font-semibold text-rose-300 hover:text-white bg-rose-500/15 hover:bg-rose-500/30 border border-rose-400/20 rounded-xl transition-all"
            >
              <DeleteOutlineIcon sx={{ fontSize: 17 }} />
              <span>Delete Chat for Both</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default ProfileUI;
