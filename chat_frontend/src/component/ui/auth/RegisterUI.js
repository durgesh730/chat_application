import React from 'react';
import { Link } from 'react-router-dom';
import Checkbox from '@mui/material/Checkbox';
import { CircularProgress } from '@mui/material';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import MailOutlineIcon from '@mui/icons-material/MailOutline';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import AuthShell, { AuthInput, PasswordRequirements } from './AuthShell';

const RegisterUI = ({ handleRegister, user, updateState, isLoading }) => {
  return (
    <AuthShell
      reverse
      title="Create account"
      subtitle="Claim your unique handle and start chatting securely."
      showcaseBadge="Your Private Space"
      showcaseHeading="Join NanoChat in seconds."
      showcaseSubtext="Get your own unique ID, accept only the chat invites you want, and enjoy smart AI writing assistance."
      footer={
        <p>
          Already have an account?{' '}
          <Link
            to="/login"
            className="font-semibold text-pink-400 hover:text-pink-300 hover:underline transition-colors"
          >
            Sign in
          </Link>
        </p>
      }
    >
      <form onSubmit={handleRegister} className="space-y-4">
        <AuthInput
          id="register-name"
          name="name"
          type="text"
          label="Full Name"
          placeholder="Alex Morgan"
          autoComplete="name"
          value={user.name}
          onChange={(e) => updateState({ name: e.target.value })}
          icon={<PersonOutlineIcon sx={{ fontSize: 19 }} />}
        />

        <AuthInput
          id="register-email"
          name="email"
          type="email"
          label="Email Address"
          placeholder="alex@company.com"
          autoComplete="email"
          value={user.email}
          onChange={(e) => updateState({ email: e.target.value })}
          icon={<MailOutlineIcon sx={{ fontSize: 19 }} />}
        />

        <div className="space-y-2">
          <AuthInput
            id="register-password"
            name="password"
            label="Password"
            placeholder="Create a strong password"
            autoComplete="new-password"
            isPassword
            value={user.password}
            onChange={(e) => updateState({ password: e.target.value })}
            icon={<LockOutlinedIcon sx={{ fontSize: 19 }} />}
          />
          <PasswordRequirements password={user.password} />
        </div>

        <AuthInput
          id="register-cpassword"
          name="cpassword"
          label="Confirm Password"
          placeholder="Re-enter your password"
          autoComplete="new-password"
          isPassword
          value={user.cpassword}
          onChange={(e) => updateState({ cpassword: e.target.value })}
          icon={<LockOutlinedIcon sx={{ fontSize: 19 }} />}
        />

        <label
          htmlFor="terms"
          className="flex items-center gap-2 pt-1 cursor-pointer select-none"
        >
          <Checkbox
            id="terms"
            size="small"
            checked={Boolean(user.checked)}
            onChange={(event) => updateState({ checked: event.target.checked })}
            sx={{
              padding: '4px',
              color: 'rgba(255,255,255,0.45)',
              '&.Mui-checked': {
                color: '#ec4899',
              },
            }}
          />
          <span className="text-xs text-white/65">
            I agree to the{' '}
            <span className="font-semibold text-pink-400">Terms &amp; Conditions</span>
          </span>
        </label>

        <button
          type="submit"
          disabled={isLoading}
          className="group relative flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-purple-500/30 transition-all duration-200 hover:shadow-xl hover:shadow-pink-500/35 hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-70 disabled:cursor-not-allowed"
        >
          {isLoading ? (
            <>
              <CircularProgress size={16} sx={{ color: 'white' }} />
              <span>Creating account...</span>
            </>
          ) : (
            <>
              <span>Create Account</span>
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

export default RegisterUI;
