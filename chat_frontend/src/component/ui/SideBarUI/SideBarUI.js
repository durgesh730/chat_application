import React, { useState, useMemo, useEffect } from 'react';
import SearchInput from '../../custom/SearchInput';
import { useGetAllUser } from '../../../hooks/auth/auth';
import { useAuth } from '../../../context/AuthContext';
import { useSocket } from '../../../context/SocketContext';
import LogoutIcon from '@mui/icons-material/Logout';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import VolumeUpIcon from '@mui/icons-material/VolumeUp';
import VolumeOffIcon from '@mui/icons-material/VolumeOff';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';
import MarkEmailUnreadOutlinedIcon from '@mui/icons-material/MarkEmailUnreadOutlined';
import PersonSearchOutlinedIcon from '@mui/icons-material/PersonSearchOutlined';
import CheckIcon from '@mui/icons-material/Check';
import CloseIcon from '@mui/icons-material/Close';
import SendIcon from '@mui/icons-material/Send';
import BlockIcon from '@mui/icons-material/Block';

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
import ProfileUI from '../profileUI.js/ProfileUI';
import { getSoundEnabled, setSoundEnabled } from '../../../helper/sound';

export default function SideDrawer({ onSelectContact }) {
  const { state, isLoading, setParams } = useGetAllUser();
  const { setReceiver, receiver, user, logout } = useAuth();
  const {
    isUserOnline,
    unreadCounts,
    resetUnreadForUser,
    recentConversations,
    pendingInvites,
    connectedUsers,
    connectionsLoading,
    connectedUserIds,
    blockedUsers,
    blockedUserIds,
    sendInvite,
    respondInvite,
    unblockUser,
    fetchPendingInvites,
    fetchConnectedUsers,
    fetchBlockedUsers,
  } = useSocket();

  const [activeTab, setActiveTab] = useState('chats'); // 'chats' | 'requests' | 'discover'
  const [search, setSearch] = useState('');
  const [openDrawer, setOpenDrawer] = useState(false);
  const [soundOn, setSoundOn] = useState(getSoundEnabled());

  // Invite modal dialog
  const [inviteModalUser, setInviteModalUser] = useState(null);
  const [inviteNote, setInviteNote] = useState('Hey! Let\'s chat.');
  const [sendingInvite, setSendingInvite] = useState(false);

  useEffect(() => {
    fetchPendingInvites();
    fetchConnectedUsers();
    fetchBlockedUsers();
  }, [fetchPendingInvites, fetchConnectedUsers, fetchBlockedUsers]);

  // Debounced server-side search ONLY when in Discover tab and query >= 2 chars
  const cleanDiscoverQuery = search.trim().replace(/^@/, '');
  useEffect(() => {
    if (activeTab !== 'discover' || cleanDiscoverQuery.length < 2) {
      setParams((prev) => (prev.search ? { ...prev, search: '' } : prev));
      return;
    }

    const timer = setTimeout(() => {
      setParams((prev) => ({
        ...prev,
        page: 1,
        search: cleanDiscoverQuery,
      }));
    }, 280);

    return () => clearTimeout(timer);
  }, [activeTab, cleanDiscoverQuery, setParams]);

  const handleSearchChange = (e) => {
    const val = e.target.value;
    setSearch(val);

    const q = val.trim().toLowerCase().replace(/^@/, '');
    if (q.length >= 2 && activeTab !== 'discover') {
      const matchesConnectedChat =
        Array.isArray(connectedUsers) &&
        connectedUsers.some((item) => {
          if (blockedUserIds.has(String(item._id))) return false;
          const username = (item.username || '').toLowerCase();
          const uniqueId = (item.uniqueId || '').toLowerCase();
          return username.includes(q) || uniqueId.includes(q);
        });

      if (!matchesConnectedChat) {
        setActiveTab('discover');
      }
    }
  };

  const handleToggleSound = () => {
    const nextState = !soundOn;
    setSoundOn(nextState);
    setSoundEnabled(nextState);
  };

  const handleSelectUser = (contact) => {
    setReceiver(contact);
    resetUnreadForUser(contact._id);
    if (onSelectContact) {
      onSelectContact(contact);
    }
  };

  const handleSendInviteSubmit = async () => {
    if (!inviteModalUser) return;
    setSendingInvite(true);
    try {
      await sendInvite(inviteModalUser._id, inviteNote);
      setInviteModalUser(null);
      setInviteNote('Hey! Let\'s chat.');
      fetchPendingInvites();
      fetchConnectedUsers();
    } catch (err) {
      alert(err.message || 'Failed to send invite');
    } finally {
      setSendingInvite(false);
    }
  };

  const handleAcceptInvite = async (inviteId, partner) => {
    try {
      await respondInvite(inviteId, 'accept');
      fetchConnectedUsers();
      fetchPendingInvites();
      if (partner) {
        setReceiver(partner);
      }
    } catch (err) {
      alert(err.message || 'Error accepting invite');
    }
  };

  const handleRejectInvite = async (inviteId) => {
    try {
      await respondInvite(inviteId, 'reject');
      fetchPendingInvites();
    } catch (err) {
      alert(err.message || 'Error declining invite');
    }
  };

  const handleBlockInvite = async (inviteId) => {
    try {
      await respondInvite(inviteId, 'block');
      fetchPendingInvites();
      fetchBlockedUsers();
    } catch (err) {
      alert(err.message || 'Error blocking user');
    }
  };

  const handleUnblockUser = async (targetUserId) => {
    try {
      await unblockUser(targetUserId);
      fetchBlockedUsers();
    } catch (err) {
      alert(err.message || 'Error unblocking user');
    }
  };

  // 1. Accepted Chats list (sourced directly from /invite/connections)
  const acceptedChatUsers = useMemo(() => {
    if (!Array.isArray(connectedUsers)) return [];
    return connectedUsers
      .filter((item) => !blockedUserIds.has(String(item._id)))
      .filter((item) => {
        const query = search.toLowerCase().replace(/^@/, '');
        if (!query) return true;
        const username = (item.username || '').toLowerCase();
        const uniqueId = (item.uniqueId || '').toLowerCase();
        return username.includes(query) || uniqueId.includes(query);
      })
      .sort((a, b) => {
        const timeA = recentConversations[a._id]?.lastMessageTime
          ? new Date(recentConversations[a._id].lastMessageTime).getTime()
          : 0;
        const timeB = recentConversations[b._id]?.lastMessageTime
          ? new Date(recentConversations[b._id].lastMessageTime).getTime()
          : 0;
        return timeB - timeA;
      });
  }, [connectedUsers, blockedUserIds, search, recentConversations]);

  // 2. Discover Users list (ONLY populated after user searches)
  const discoverUsers = useMemo(() => {
    if (cleanDiscoverQuery.length < 2 || !Array.isArray(state?.data)) return [];
    return state.data;
  }, [state?.data, cleanDiscoverQuery]);

  const formatMessageTime = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return '';

    const today = new Date();
    const isToday =
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear();

    if (isToday) {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
    return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
  };

  const userHandle = user?.username
    ? `@${user.username.replace(/^@/, '')}`
    : `@user_${user?._id ? String(user._id).slice(-6) : 'me'}`;

  const userUniqueId = user?.uniqueId || (user?._id ? `u_${String(user._id).slice(-8)}` : '');

  return (
    <div className="h-full min-h-0 w-full md:w-[320px] lg:w-[340px] flex flex-col glass-sidebar border-r border-white/10 select-none text-white overflow-hidden">
      {/* macOS Window Dots + Current User Header */}
      <div className="shrink-0 px-4 pt-3.5 pb-3 border-b border-white/10">
        {/* Subtle macOS Window Chrome Dots */}
        <div className="hidden md:flex items-center gap-1.5 mb-3">
          <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
        </div>

        <div className="flex items-center justify-between">
          <div
            onClick={() => setOpenDrawer(true)}
            className="flex items-center space-x-3 cursor-pointer group min-w-0"
          >
            <div className="relative shrink-0">
              <img
                src={
                  user?.profile_image ||
                  `https://ui-avatars.com/api/?background=6366f1&color=fff&size=128&rounded=true&name=${encodeURIComponent(userHandle)}`
                }
                alt={userHandle}
                className="w-10 h-10 rounded-full object-cover shadow-md ring-2 ring-white/20 group-hover:ring-pink-400/70 group-hover:scale-105 transition-all duration-200"
              />
              <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-400 border-2 border-[#121526] rounded-full">
                <span className="absolute inset-0 rounded-full bg-emerald-400 animate-ping opacity-75" />
              </span>
            </div>
            <div className="min-w-0">
              <h1 className="text-base font-extrabold tracking-tight text-white group-hover:text-pink-300 transition-colors truncate">
                Chats
              </h1>
              <span className="text-[11px] font-medium text-white/45 block truncate">
                {userHandle} {userUniqueId ? `• ${userUniqueId}` : ''}
              </span>
            </div>
          </div>

          {/* Translucent Round Action Icons */}
          <div className="flex items-center space-x-1.5">
            <Tooltip title={soundOn ? 'Sound Notifications On' : 'Sound Notifications Muted'} arrow>
              <button
                type="button"
                onClick={handleToggleSound}
                className={`w-8 h-8 rounded-full flex items-center justify-center transition-all duration-150 hover:scale-105 ${
                  soundOn
                    ? 'bg-white/[0.08] hover:bg-white/[0.16] text-white/85'
                    : 'bg-white/[0.04] text-white/40 hover:bg-white/[0.1]'
                }`}
              >
                {soundOn ? <VolumeUpIcon sx={{ fontSize: 16 }} /> : <VolumeOffIcon sx={{ fontSize: 16 }} />}
              </button>
            </Tooltip>

            <Tooltip title="View My ID & Profile" arrow>
              <button
                type="button"
                onClick={() => setOpenDrawer(true)}
                className="w-8 h-8 rounded-full bg-white/[0.08] hover:bg-white/[0.16] text-white/85 flex items-center justify-center transition-all duration-150 hover:scale-105"
              >
                <PersonOutlineIcon sx={{ fontSize: 16 }} />
              </button>
            </Tooltip>

            <Tooltip title="Logout" arrow>
              <button
                type="button"
                onClick={logout}
                className="w-8 h-8 rounded-full bg-white/[0.08] hover:bg-rose-500/25 hover:text-rose-300 text-white/85 flex items-center justify-center transition-all duration-150 hover:scale-105"
              >
                <LogoutIcon sx={{ fontSize: 16 }} />
              </button>
            </Tooltip>
          </div>
        </div>
      </div>

      {/* Search Input */}
      <div className="shrink-0 px-3.5 pt-3 pb-2">
        <SearchInput
          search={search}
          onchange={handleSearchChange}
          onClear={() => setSearch('')}
          placeholder={
            activeTab === 'discover'
              ? 'Search unique ID or @username...'
              : 'Search @username, ID, or chats...'
          }
        />
      </div>

      {/* Segmented Dark Glass Tabs (Chats | Requests | Discover) */}
      <div className="shrink-0 px-3.5 pb-2">
        <div className="flex p-1 bg-white/[0.06] border border-white/10 rounded-xl gap-1 text-xs font-semibold">
          {/* Chats Tab */}
          <button
            type="button"
            onClick={() => setActiveTab('chats')}
            className={`flex-1 py-1.5 px-2 rounded-lg flex items-center justify-center space-x-1.5 transition-all duration-200 ${
              activeTab === 'chats'
                ? 'bg-white/[0.14] text-white shadow-sm'
                : 'text-white/50 hover:text-white/85'
            }`}
          >
            <ChatBubbleOutlineIcon sx={{ fontSize: 14 }} />
            <span>Chats</span>
            {acceptedChatUsers.length > 0 && (
              <span className="text-[10px] text-white/50 font-bold">
                {acceptedChatUsers.length}
              </span>
            )}
          </button>

          {/* Requests Tab */}
          <button
            type="button"
            onClick={() => setActiveTab('requests')}
            className={`flex-1 py-1.5 px-2 rounded-lg flex items-center justify-center space-x-1.5 transition-all duration-200 relative ${
              activeTab === 'requests'
                ? 'bg-white/[0.14] text-white shadow-sm'
                : 'text-white/50 hover:text-white/85'
            }`}
          >
            <MarkEmailUnreadOutlinedIcon sx={{ fontSize: 14 }} />
            <span>Requests</span>
            {pendingInvites.length > 0 && (
              <span className="px-1.5 py-0.2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-full text-[10px] font-bold animate-pulse">
                {pendingInvites.length}
              </span>
            )}
          </button>

          {/* Discover Tab */}
          <button
            type="button"
            onClick={() => setActiveTab('discover')}
            className={`flex-1 py-1.5 px-2 rounded-lg flex items-center justify-center space-x-1.5 transition-all duration-200 ${
              activeTab === 'discover'
                ? 'bg-white/[0.14] text-white shadow-sm'
                : 'text-white/50 hover:text-white/85'
            }`}
          >
            <PersonSearchOutlinedIcon sx={{ fontSize: 14 }} />
            <span>Discover</span>
          </button>
        </div>
      </div>

      {/* Tab Contents */}
      <div className="flex-1 min-h-0 overflow-y-auto px-2.5 pb-4">
        {activeTab === 'chats' ? (
          /* TAB 1: ACCEPTED CHATS */
          connectionsLoading ? (
            <div className="flex flex-col items-center justify-center h-48 space-y-2.5 text-white/45 animate-fade-in">
              <div className="w-7 h-7 border-2 border-pink-400 border-t-transparent rounded-full animate-spin" />
              <span className="text-xs font-medium">Loading conversations...</span>
            </div>
          ) : acceptedChatUsers.length === 0 ? (
            <div className="text-center py-12 px-4 text-white/50 animate-fade-up">
              <div className="w-14 h-14 bg-white/[0.08] border border-white/10 text-pink-300 rounded-2xl flex items-center justify-center mx-auto mb-3">
                <ChatBubbleOutlineIcon sx={{ fontSize: 26 }} />
              </div>
              <p className="text-sm font-bold text-white">No active chats yet</p>
              <p className="text-xs mt-1 text-white/50 max-w-xs mx-auto leading-relaxed">
                Users can only chat after an invite is sent and accepted.
              </p>
              <button
                type="button"
                onClick={() => setActiveTab('discover')}
                className="mt-4 px-4 py-2 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 hover:opacity-95 text-white rounded-xl text-xs font-semibold shadow-lg shadow-purple-500/25 transition-all hover:-translate-y-0.5"
              >
                Discover Users &amp; Send Invite
              </button>
            </div>
          ) : (
            <ul className="space-y-1.5">
              {acceptedChatUsers.map((item, idx) => {
                const isSelected = Boolean(receiver?._id && String(receiver._id) === String(item._id));
                const online = isUserOnline(item._id);
                const unread = unreadCounts[item._id] || 0;
                const recent = recentConversations[item._id];
                const handle = item.username
                  ? `@${item.username.replace(/^@/, '')}`
                  : `@user_${item._id.slice(-6)}`;
                const uid = item.uniqueId || `u_${item._id.slice(-8)}`;

                return (
                  <li
                    key={item._id}
                    style={{ animationDelay: `${Math.min(idx, 8) * 35}ms` }}
                    className="animate-fade-up"
                  >
                    <button
                      type="button"
                      onClick={() => handleSelectUser(item)}
                      className={`relative w-full text-left py-3 px-3 rounded-2xl transition-all duration-200 flex items-center space-x-3 border ${
                        isSelected
                          ? 'bg-gradient-to-r from-indigo-500/30 via-purple-500/25 to-pink-500/25 border-pink-400/45 text-white shadow-lg shadow-purple-500/20 backdrop-blur-md'
                          : 'border-transparent hover:bg-white/[0.08] text-white/90'
                      }`}
                    >
                      {/* Active Chat Glowing Left Indicator Bar */}
                      {isSelected && (
                        <span className="absolute left-1 top-2.5 bottom-2.5 w-1 rounded-full bg-gradient-to-b from-sky-400 via-purple-400 to-pink-500 shadow-sm shadow-pink-500/50" />
                      )}

                      {/* Avatar */}
                      <div className={`relative shrink-0 ${isSelected ? 'ml-1.5' : ''} transition-all`}>
                        <img
                          src={
                            item?.profile_image ||
                            `https://ui-avatars.com/api/?background=6366f1&color=fff&size=128&rounded=true&name=${encodeURIComponent(handle)}`
                          }
                          alt={handle}
                          className={`w-12 h-12 rounded-full object-cover shadow-md transition-all ${
                            isSelected ? 'ring-2 ring-pink-400/80' : 'ring-1 ring-white/15'
                          }`}
                        />
                        <span
                          className={`absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full border-2 border-[#151829] ${
                            online ? 'bg-emerald-400' : 'bg-slate-500'
                          }`}
                          title={online ? 'Online' : 'Offline'}
                        />
                      </div>

                      {/* User Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-0.5">
                          <span className="text-sm font-bold truncate text-white">
                            {handle}
                          </span>
                          {recent?.lastMessageTime && (
                            <span
                              className={`text-[10px] shrink-0 ml-1 font-medium ${
                                isSelected ? 'text-pink-200' : 'text-white/45'
                              }`}
                            >
                              {formatMessageTime(recent.lastMessageTime)}
                            </span>
                          )}
                        </div>

                        <div className="flex items-center justify-between">
                          <p
                            className={`text-xs truncate max-w-[160px] ${
                              isSelected
                                ? 'text-white/85 font-medium'
                                : unread > 0
                                ? 'font-semibold text-white'
                                : 'text-white/50'
                            }`}
                          >
                            {recent?.lastMessage || (online ? 'Active now' : uid)}
                          </p>

                          {unread > 0 ? (
                            <span className="ml-2 px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-gradient-to-r from-indigo-500 to-pink-500 text-white shadow-xs">
                              {unread > 99 ? '99+' : unread}
                            </span>
                          ) : isSelected ? (
                            <span className="ml-2 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider rounded-full bg-white/15 text-pink-200">
                              Open
                            </span>
                          ) : online ? (
                            <span className="ml-2 w-2 h-2 rounded-full bg-sky-400/80 shrink-0" />
                          ) : null}
                        </div>
                      </div>
                    </button>
                  </li>
                );
              })}

              {cleanDiscoverQuery.length >= 2 && (
                <li className="pt-1">
                  <button
                    type="button"
                    onClick={() => setActiveTab('discover')}
                    className="w-full py-2.5 px-3 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-xs font-semibold text-sky-300 hover:text-sky-200 flex items-center justify-center gap-1.5 transition-all"
                  >
                    <PersonSearchOutlinedIcon sx={{ fontSize: 15 }} />
                    <span>Find other users matching &ldquo;{search.trim()}&rdquo; in Discover</span>
                  </button>
                </li>
              )}
            </ul>
          )
        ) : activeTab === 'requests' ? (
          /* TAB 2: INCOMING CHAT INVITES + BLOCKED USERS */
          <div className="space-y-4 mt-1">
            {pendingInvites.length === 0 ? (
              <div className="text-center py-10 px-4 text-white/50 animate-fade-up">
                <div className="w-14 h-14 bg-white/[0.07] border border-white/10 text-white/50 rounded-2xl flex items-center justify-center mx-auto mb-3">
                  <MarkEmailUnreadOutlinedIcon sx={{ fontSize: 26 }} />
                </div>
                <p className="text-sm font-bold text-white">No message requests</p>
                <p className="text-xs mt-1 text-white/50 leading-relaxed">
                  When someone wants to start a 1-on-1 chat with you, their invite will appear here.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                <span className="text-[11px] font-bold text-white/45 uppercase tracking-wider px-2 block">
                  Pending Invites ({pendingInvites.length})
                </span>
                {pendingInvites.map((invite, idx) => {
                  const sender = invite.senderId;
                  const handle = sender?.username
                    ? `@${sender.username.replace(/^@/, '')}`
                    : `@user_${sender?._id ? String(sender._id).slice(-6) : 'anonymous'}`;
                  const uid = sender?.uniqueId || (sender?._id ? `u_${String(sender._id).slice(-8)}` : '');

                  return (
                    <div
                      key={invite._id}
                      style={{ animationDelay: `${idx * 45}ms` }}
                      className="p-3.5 bg-white/[0.07] border border-white/10 rounded-2xl space-y-2.5 hover:bg-white/[0.11] transition-all animate-fade-up backdrop-blur-md"
                    >
                      <div className="flex items-center space-x-3">
                        <img
                          src={
                            sender?.profile_image ||
                            `https://ui-avatars.com/api/?background=6366f1&color=fff&size=128&rounded=true&name=${encodeURIComponent(handle)}`
                          }
                          alt={handle}
                          className="w-11 h-11 rounded-full object-cover ring-1 ring-white/20"
                        />
                        <div className="min-w-0 flex-1">
                          <span className="text-sm font-bold text-white block truncate">
                            {handle}
                          </span>
                          <span className="text-[11px] font-mono text-white/45 block truncate">
                            {uid}
                          </span>
                        </div>
                      </div>

                      <p className="text-xs text-white/75 bg-black/25 border border-white/10 p-2.5 rounded-xl italic">
                        &ldquo;{invite.message || 'Wants to start a chat with you'}&rdquo;
                      </p>

                      <div className="flex space-x-2 pt-0.5">
                        <button
                          type="button"
                          onClick={() => handleAcceptInvite(invite._id, sender)}
                          className="flex-1 py-2 px-3 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white rounded-xl text-xs font-bold shadow-md shadow-purple-500/25 hover:opacity-95 flex items-center justify-center space-x-1 transition-all"
                        >
                          <CheckIcon sx={{ fontSize: 15 }} />
                          <span>Accept</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRejectInvite(invite._id)}
                          className="py-2 px-3 bg-white/[0.08] text-white/75 hover:text-rose-300 hover:bg-rose-500/20 rounded-xl text-xs font-semibold flex items-center justify-center space-x-1 transition-colors"
                        >
                          <CloseIcon sx={{ fontSize: 15 }} />
                          <span>Decline</span>
                        </button>
                        <Tooltip title="Block user" arrow>
                          <button
                            type="button"
                            onClick={() => handleBlockInvite(invite._id)}
                            className="p-2 bg-white/[0.08] text-amber-300/80 hover:text-white hover:bg-amber-500/30 rounded-xl transition-colors"
                          >
                            <BlockIcon sx={{ fontSize: 15 }} />
                          </button>
                        </Tooltip>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Blocked Users Section */}
            {blockedUsers.length > 0 && (
              <div className="space-y-2 pt-2 border-t border-white/10">
                <span className="text-[11px] font-bold text-amber-300/75 uppercase tracking-wider px-2 block">
                  Blocked Users ({blockedUsers.length})
                </span>
                {blockedUsers.map((bUser) => {
                  const handle = bUser.username
                    ? `@${bUser.username.replace(/^@/, '')}`
                    : `@user_${String(bUser._id).slice(-6)}`;
                  const uid = bUser.uniqueId || `u_${String(bUser._id).slice(-8)}`;
                  return (
                    <div
                      key={bUser._id}
                      className="p-3 bg-white/[0.05] border border-white/10 rounded-2xl flex items-center justify-between space-x-3"
                    >
                      <div className="flex items-center space-x-2.5 min-w-0">
                        <img
                          src={
                            bUser?.profile_image ||
                            `https://ui-avatars.com/api/?background=6366f1&color=fff&size=128&rounded=true&name=${encodeURIComponent(handle)}`
                          }
                          alt={handle}
                          className="w-10 h-10 rounded-full object-cover opacity-70"
                        />
                        <div className="min-w-0">
                          <span className="text-xs font-bold text-white/85 block truncate">
                            {handle}
                          </span>
                          <span className="text-[10px] font-mono text-white/40 block truncate">
                            {uid}
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleUnblockUser(bUser._id)}
                        className="py-1.5 px-3 bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-400/30 text-emerald-200 rounded-xl text-[11px] font-bold transition-colors shrink-0"
                      >
                        Unblock
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ) : (
          /* TAB 3: DISCOVER & SEND INVITES (SEARCH-ONLY FOR PRIVACY) */
          <div className="space-y-2 mt-1">
            {cleanDiscoverQuery.length < 2 ? (
              <div className="text-center py-12 px-4 text-white/50 animate-fade-up">
                <div className="w-14 h-14 bg-white/[0.07] border border-white/10 text-sky-300 rounded-2xl flex items-center justify-center mx-auto mb-3">
                  <PersonSearchOutlinedIcon sx={{ fontSize: 26 }} />
                </div>
                <p className="text-sm font-bold text-white">Search to Find Users</p>
                <p className="text-xs mt-1.5 text-white/50 max-w-[230px] mx-auto leading-relaxed">
                  For privacy, new accounts stay hidden until you search by their <strong className="text-white/80">@username</strong> or Unique ID (at least 2 characters).
                </p>
              </div>
            ) : isLoading ? (
              <div className="flex flex-col items-center justify-center h-40 space-y-2.5 text-white/45 animate-fade-in">
                <div className="w-6 h-6 border-2 border-pink-400 border-t-transparent rounded-full animate-spin" />
                <span className="text-xs font-medium">Searching accounts...</span>
              </div>
            ) : (
              <>
                <span className="text-[11px] font-bold text-white/45 uppercase tracking-wider px-2 block">
                  Matching Users ({discoverUsers.length})
                </span>
                {discoverUsers.length === 0 ? (
                  <div className="text-center py-10 px-4 text-white/45 text-xs animate-fade-in">
                    No account found matching &ldquo;{search}&rdquo;
                  </div>
                ) : (
                  discoverUsers.map((item, idx) => {
                const isConnected = connectedUserIds.has(String(item._id));
                const isBlocked = blockedUserIds.has(String(item._id));
                const isSelected = Boolean(receiver?._id && String(receiver._id) === String(item._id));
                const online = isUserOnline(item._id);
                const handle = item.username
                  ? `@${item.username.replace(/^@/, '')}`
                  : `@user_${item._id.slice(-6)}`;
                const uid = item.uniqueId || `u_${item._id.slice(-8)}`;

                return (
                  <div
                    key={item._id}
                    style={{ animationDelay: `${Math.min(idx, 8) * 35}ms` }}
                    className={`p-3 rounded-2xl flex items-center justify-between space-x-3 transition-all animate-fade-up border ${
                      isSelected
                        ? 'bg-gradient-to-r from-indigo-500/30 via-purple-500/25 to-pink-500/25 border-pink-400/45 shadow-lg shadow-purple-500/15'
                        : 'bg-white/[0.06] border-white/10 hover:bg-white/[0.11]'
                    }`}
                  >
                    <div className="flex items-center space-x-3 min-w-0">
                      <div className="relative shrink-0">
                        <img
                          src={
                            item?.profile_image ||
                            `https://ui-avatars.com/api/?background=6366f1&color=fff&size=128&rounded=true&name=${encodeURIComponent(handle)}`
                          }
                          alt={handle}
                          className="w-11 h-11 rounded-full object-cover ring-1 ring-white/20"
                        />
                        <span
                          className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-[#151829] ${
                            online ? 'bg-emerald-400' : 'bg-slate-500'
                          }`}
                        />
                      </div>
                      <div className="min-w-0">
                        <span className="text-sm font-bold text-white block truncate">
                          {handle}
                        </span>
                        <span className="text-[11px] font-mono text-white/45 block truncate">
                          {uid}
                        </span>
                      </div>
                    </div>

                    {isBlocked ? (
                      <button
                        type="button"
                        onClick={() => handleUnblockUser(item._id)}
                        className="py-1.5 px-3 bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-400/30 text-emerald-200 rounded-xl text-xs font-bold transition-colors shrink-0"
                      >
                        Unblock
                      </button>
                    ) : isConnected ? (
                      <button
                        type="button"
                        onClick={() => {
                          setReceiver(item);
                          setActiveTab('chats');
                        }}
                        className="py-1.5 px-3.5 bg-white/[0.12] text-white rounded-xl text-xs font-bold hover:bg-white/20 transition-colors shrink-0"
                      >
                        Chat
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setInviteModalUser(item)}
                        className="py-1.5 px-3.5 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white rounded-xl text-xs font-bold shadow-md shadow-purple-500/25 hover:opacity-95 transition-all shrink-0 flex items-center space-x-1"
                      >
                        <SendIcon sx={{ fontSize: 13 }} />
                        <span>Invite</span>
                      </button>
                    )}
                  </div>
                );
              })
            )}
              </>
            )}
          </div>
        )}
      </div>

      {/* User Profile Drawer */}
      <Drawer
        PaperProps={{
          sx: {
            width: { xs: '88%', sm: '360px' },
            backgroundColor: 'rgba(13, 16, 30, 0.92)',
            backdropFilter: 'blur(24px)',
            color: '#fff',
            borderRight: '1px solid rgba(255,255,255,0.12)',
          },
        }}
        anchor="left"
        open={openDrawer}
        onClose={() => setOpenDrawer(false)}
      >
        <ProfileUI profile={user} isCurrentAuthUser={true} />
      </Drawer>

      {/* Send Chat Invite Modal */}
      <Dialog
        open={Boolean(inviteModalUser)}
        onClose={() => setInviteModalUser(null)}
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
            In private messaging, you can only chat once{' '}
            <strong className="text-white">
              {inviteModalUser?.username
                ? `@${inviteModalUser.username.replace(/^@/, '')}`
                : 'this user'}
            </strong>{' '}
            accepts your chat invite.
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
            onClick={() => setInviteModalUser(null)}
            sx={{ textTransform: 'none', color: 'rgba(255,255,255,0.6)', borderRadius: 2.5 }}
          >
            Cancel
          </MuiButton>
          <MuiButton
            onClick={handleSendInviteSubmit}
            variant="contained"
            disabled={sendingInvite}
            sx={{
              textTransform: 'none',
              borderRadius: 2.5,
              px: 2.5,
              fontWeight: 700,
              background: 'linear-gradient(to right, #6366f1, #a855f7, #ec4899)',
            }}
          >
            {sendingInvite ? <CircularProgress size={16} sx={{ color: 'white' }} /> : 'Send Invite'}
          </MuiButton>
        </DialogActions>
      </Dialog>
    </div>
  );
}
