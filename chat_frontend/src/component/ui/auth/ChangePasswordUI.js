import React from 'react';
import { Link } from 'react-router-dom';
import { CircularProgress } from '@mui/material';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import AuthShell, { AuthInput, PasswordRequirements } from './AuthShell';

const ChangePasswordUI = ({ submit, state, updateState, isLoading }) => {
  return (
    <AuthShell
      title="Set new password"
      subtitle="Choose a strong password you haven't used before."
      showcaseBadge="Security Update"
      showcaseHeading="Keep your conversations protected."
      showcaseSubtext="Once updated, you can sign straight back into your private chat workspace."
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
      <form onSubmit={submit} className="space-y-4">
        <div className="space-y-2">
          <AuthInput
            id="reset-password"
            name="password"
            label="New Password"
            placeholder="Create a strong password"
            autoComplete="new-password"
            isPassword
            value={state.password}
            onChange={(e) => updateState({ password: e.target.value })}
            icon={<LockOutlinedIcon sx={{ fontSize: 19 }} />}
          />
          <PasswordRequirements password={state.password} />
        </div>

        <AuthInput
          id="reset-cpassword"
          name="cpassword"
          label="Confirm Password"
          placeholder="Re-enter your new password"
          autoComplete="new-password"
          isPassword
          value={state.cpassword}
          onChange={(e) => updateState({ cpassword: e.target.value })}
          icon={<LockOutlinedIcon sx={{ fontSize: 19 }} />}
        />

        <button
          type="submit"
          disabled={isLoading}
          className="group relative flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-purple-500/30 transition-all duration-200 hover:shadow-xl hover:shadow-pink-500/35 hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-70 disabled:cursor-not-allowed"
        >
          {isLoading ? (
            <>
              <CircularProgress size={16} sx={{ color: 'white' }} />
              <span>Updating password...</span>
            </>
          ) : (
            <>
              <span>Update Password</span>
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

export default ChangePasswordUI;
