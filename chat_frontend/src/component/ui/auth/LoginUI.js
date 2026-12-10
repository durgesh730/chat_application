import React from 'react';
import { Link } from 'react-router-dom';
import { CircularProgress } from '@mui/material';
import MailOutlineIcon from '@mui/icons-material/MailOutline';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import AuthShell, { AuthInput } from './AuthShell';

const LoginUI = ({ login, user, updateState, isLoading }) => {
  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to continue your private 1-on-1 conversations."
      showcaseBadge="End-to-End Invite Privacy"
      showcaseHeading="Pick up right where you left off."
      showcaseSubtext="Real-time messaging, media sharing, and AI-powered replies — organized in a calm, distraction-free space."
      footer={
        <p>
          Don&apos;t have an account?{' '}
          <Link
            to="/register"
            className="font-semibold text-pink-400 hover:text-pink-300 hover:underline transition-colors"
          >
            Create an account
          </Link>
        </p>
      }
    >
      <form onSubmit={login} className="space-y-4">
        <AuthInput
          id="login-email"
          name="email"
          type="email"
          label="Email Address"
          placeholder="name@example.com"
          autoComplete="email"
          value={user.email}
          onChange={(e) => updateState({ email: e.target.value })}
          icon={<MailOutlineIcon sx={{ fontSize: 19 }} />}
        />

        <AuthInput
          id="login-password"
          name="password"
          label="Password"
          placeholder="Enter your password"
          autoComplete="current-password"
          isPassword
          value={user.password}
          onChange={(e) => updateState({ password: e.target.value })}
          icon={<LockOutlinedIcon sx={{ fontSize: 19 }} />}
        />

        <div className="flex items-center justify-end pt-0.5">
          <Link
            to="/forgot/password"
            className="text-xs font-semibold text-sky-400 hover:text-sky-300 hover:underline transition-colors"
          >
            Forgot password?
          </Link>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="group relative flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-purple-500/30 transition-all duration-200 hover:shadow-xl hover:shadow-pink-500/35 hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-70 disabled:cursor-not-allowed"
        >
          {isLoading ? (
            <>
              <CircularProgress size={16} sx={{ color: 'white' }} />
              <span>Signing in...</span>
            </>
          ) : (
            <>
              <span>Sign in</span>
              <ArrowForwardRoundedIcon
                sx={{ fontSize: 18 }}
                className="transition-transform duration-200 group-hover:translate-x-1"
              />
            </>
          )}
        </button>
      </form>
    </AuthShell>
  );
};

export default LoginUI;
