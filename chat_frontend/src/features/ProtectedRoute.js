import React from 'react';
import { Navigate } from 'react-router-dom';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';
import { useAuth } from '../context/AuthContext';
import SideDrawer from '../component/ui/SideBarUI/SideBarUI';
import EmptyChatState from '../component/ui/EmptyChatState';

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, receiver } = useAuth();

  // Dark glass branded splash loader while checking authentication status
  if (isAuthenticated === null) {
    return (
      <div className="relative flex flex-col items-center justify-center min-h-screen overflow-hidden bg-glass-mesh">
        <div className="pointer-events-none absolute h-80 w-80 rounded-full bg-purple-500/30 blur-3xl animate-pulse" />
        <div className="relative flex flex-col items-center animate-fade-up">
          <div className="relative mb-5">
            <div className="h-16 w-16 rounded-3xl bg-gradient-to-tr from-blue-500 via-purple-500 to-rose-500 text-white flex items-center justify-center shadow-2xl shadow-purple-500/40 animate-float-slow">
              <ChatBubbleOutlineIcon sx={{ fontSize: 30 }} />
            </div>
            <span className="absolute -bottom-1 -right-1 h-4 w-4 rounded-full bg-emerald-400 border-2 border-slate-900 animate-ping" />
            <span className="absolute -bottom-1 -right-1 h-4 w-4 rounded-full bg-emerald-400 border-2 border-slate-900" />
          </div>
          <p className="text-sm font-bold text-white tracking-tight">NanoChat</p>
          <p className="text-xs font-medium text-white/50 mt-1">Connecting your workspace...</p>
        </div>
      </div>
    );
  }

  // Redirect to login if user is not authenticated
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-glass-mesh md:p-3 lg:p-4 flex box-border">
      {/* Subtle animated ambient glow orbs */}
      <div className="pointer-events-none hidden md:block absolute -top-24 -left-24 h-96 w-96 rounded-full bg-sky-500/20 blur-3xl animate-blob-drift" />
      <div className="pointer-events-none hidden md:block absolute -bottom-24 -right-24 h-96 w-96 rounded-full bg-rose-500/20 blur-3xl animate-blob-drift [animation-delay:5s]" />

      {/* Framed Dark Frosted Glass Workspace (macOS Messenger style) */}
      <div className="relative z-10 flex h-full min-h-0 w-full overflow-hidden bg-slate-950/45 backdrop-blur-2xl md:rounded-3xl md:border md:border-white/15 md:shadow-2xl md:shadow-black/70">
        {/* Sidebar: always visible on desktop (md:flex), hidden on mobile when chat is active */}
        <aside
          className={`h-full min-h-0 shrink-0 overflow-hidden ${
            receiver ? 'hidden md:flex' : 'flex w-full md:w-auto'
          }`}
        >
          <SideDrawer />
        </aside>

        {/* Main chat or empty state container */}
        <main className="h-full min-h-0 flex-1 min-w-0 overflow-hidden flex flex-col">
          {receiver ? children : <EmptyChatState />}
        </main>
      </div>
    </div>
  );
};

export default ProtectedRoute;
