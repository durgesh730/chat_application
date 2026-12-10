import React from 'react';
import { Link } from 'react-router-dom';
import { CircularProgress } from '@mui/material';
import MailOutlineIcon from '@mui/icons-material/MailOutline';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import AuthShell, { AuthInput } from './AuthShell';

const ForgotPasswordUI = ({ forgotPassword, email, setEmail, isLoading }) => {
  return (
    <AuthShell
      title="Forgot password?"
      subtitle="Enter the email tied to your account and we'll send you a reset link."
      showcaseBadge="Account Recovery"
      showcaseHeading="Get back into your account safely."
      showcaseSubtext="We'll email a secure one-time password reset link so you never lose your conversations."
      footer={
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 font-semibold text-sky-400 hover:text-sky-300 hover:underline transition-colors"
        >
          <ArrowBackRoundedIcon sx={{ fontSize: 16 }} />
          <span>Back to Sign in</span>
        </Link>
      }
    >
      <form onSubmit={forgotPassword} className="space-y-5">
        <AuthInput
          id="forgot-email"
          name="email"
          type="email"
          label="Email Address"
          placeholder="name@example.com"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          icon={<MailOutlineIcon sx={{ fontSize: 19 }} />}
        />

        <button
          type="submit"
          disabled={isLoading}
          className="group relative flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-purple-500/30 transition-all duration-200 hover:shadow-xl hover:shadow-pink-500/35 hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-70 disabled:cursor-not-allowed"
        >
          {isLoading ? (
            <>
              <CircularProgress size={16} sx={{ color: 'white' }} />
              <span>Sending reset link...</span>
            </>
          ) : (
            <>
              <span>Send Reset Link</span>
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

export default ForgotPasswordUI;
