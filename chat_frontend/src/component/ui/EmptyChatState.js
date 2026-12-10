import React from 'react';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';
import SecurityOutlinedIcon from '@mui/icons-material/SecurityOutlined';
import BoltOutlinedIcon from '@mui/icons-material/BoltOutlined';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import PhotoLibraryOutlinedIcon from '@mui/icons-material/PhotoLibraryOutlined';
import { useAuth } from '../../context/AuthContext';

const FEATURES = [
  {
    icon: <BoltOutlinedIcon sx={{ fontSize: 19 }} />,
    title: 'Instant Real-time',
    desc: 'Live typing, read receipts & rapid delivery',
    badgeClass: 'bg-sky-500/15 text-sky-300 border-sky-400/25',
  },
  {
    icon: <PhotoLibraryOutlinedIcon sx={{ fontSize: 19 }} />,
    title: 'Rich Media & Emoji',
    desc: 'Share photos, quick reactions & replies',
    badgeClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/25',
  },
  {
    icon: <AutoAwesomeIcon sx={{ fontSize: 19 }} />,
    title: 'Gemini AI Built-in',
    desc: 'Smart reply suggestions & message polish',
    badgeClass: 'bg-pink-500/15 text-pink-300 border-pink-400/25',
  },
  {
    icon: <SecurityOutlinedIcon sx={{ fontSize: 19 }} />,
    title: 'Invite-Gated Privacy',
    desc: 'Accept only the people you want to chat with',
    badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-400/25',
  },
];

const EmptyChatState = () => {
  const { user } = useAuth();
  const handle = user?.username
    ? `@${user.username.replace(/^@/, '')}`
    : user?.name || 'Friend';

  return (
    <div className="relative h-full flex flex-col items-center justify-center p-6 sm:p-10 bg-transparent text-center select-none overflow-y-auto">
      <div className="relative z-10 w-full max-w-2xl mx-auto animate-fade-up">
        {/* Floating Brand Icon */}
        <div className="relative inline-flex mb-6">
          <div className="w-20 h-20 bg-gradient-to-tr from-blue-500 via-purple-500 to-rose-500 rounded-3xl flex items-center justify-center shadow-2xl shadow-purple-500/35 text-white animate-float-slow">
            <ChatBubbleOutlineIcon sx={{ fontSize: 38 }} />
          </div>
          <span className="absolute -bottom-1 -right-1 w-6 h-6 bg-emerald-400 border-2 border-slate-900 rounded-full flex items-center justify-center text-slate-950 text-[11px] font-bold shadow-md">
            ✓
          </span>
        </div>

        {/* Personalized Welcome Badge */}
        <div className="inline-flex items-center gap-2 rounded-full bg-white/[0.08] border border-white/15 px-3.5 py-1 backdrop-blur-md mb-3">
          <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-xs font-semibold text-white/80">
            Signed in as <span className="text-pink-300 font-bold">{handle}</span>
          </span>
        </div>

        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white mb-2">
          Welcome to NanoChat, {user?.name || 'Friend'}!
        </h2>
        <p className="text-sm text-white/60 mb-8 leading-relaxed max-w-md mx-auto">
          Select a conversation from the sidebar, review pending requests, or discover users to send a chat invite.
        </p>

        {/* Feature Highlights Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-left">
          {FEATURES.map((feat, idx) => (
            <div
              key={feat.title}
              style={{ animationDelay: `${idx * 70}ms` }}
              className="group p-4 bg-white/[0.06] backdrop-blur-xl rounded-2xl border border-white/10 hover:bg-white/[0.11] hover:border-white/20 hover:-translate-y-0.5 transition-all duration-200 animate-fade-up"
            >
              <div className="flex items-start gap-3">
                <div
                  className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-110 ${feat.badgeClass}`}
                >
                  {feat.icon}
                </div>
                <div>
                  <h3 className="text-xs font-bold text-white group-hover:text-pink-300 transition-colors">
                    {feat.title}
                  </h3>
                  <p className="text-[11px] text-white/55 mt-0.5 leading-relaxed">
                    {feat.desc}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        <p className="mt-7 text-xs font-medium text-white/40">
          Pick a contact on the left to start messaging
        </p>
      </div>
    </div>
  );
};

export default EmptyChatState;
