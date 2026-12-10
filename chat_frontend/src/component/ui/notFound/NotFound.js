import React from 'react';
import { Link } from 'react-router-dom';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';

const NotFound = () => {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-glass-mesh px-6 text-center">
      <div className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-indigo-500/30 blur-3xl animate-blob-drift" />
      <div className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-rose-500/25 blur-3xl animate-blob-drift [animation-delay:3s]" />

      <div className="relative z-10 max-w-md rounded-3xl border border-white/15 bg-slate-950/55 p-8 backdrop-blur-2xl shadow-2xl animate-fade-up">
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-tr from-blue-500 via-purple-500 to-rose-500 text-white shadow-xl shadow-purple-500/35 animate-float-slow">
          <ChatBubbleOutlineIcon sx={{ fontSize: 38 }} />
        </div>

        <span className="inline-block rounded-full bg-white/10 border border-white/15 px-3.5 py-1 text-xs font-bold tracking-wider text-pink-300 uppercase mb-3">
          404 • Page Not Found
        </span>
        <h1 className="text-3xl font-extrabold tracking-tight text-white">
          Lost in conversation?
        </h1>
        <p className="mt-3 text-sm text-white/60 leading-relaxed">
          The page you&apos;re looking for doesn&apos;t exist or has been moved. Let&apos;s get you back to your workspace.
        </p>

        <Link
          to="/"
          className="mt-7 inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-purple-500/30 hover:shadow-xl hover:-translate-y-0.5 transition-all"
        >
          <ArrowBackRoundedIcon sx={{ fontSize: 18 }} />
          <span>Back to NanoChat</span>
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
