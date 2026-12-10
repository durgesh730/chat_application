import React, { useState } from 'react';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import BoltOutlinedIcon from '@mui/icons-material/BoltOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import VisibilityOffOutlinedIcon from '@mui/icons-material/VisibilityOffOutlined';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import RadioButtonUncheckedIcon from '@mui/icons-material/RadioButtonUnchecked';

/**
 * Frosted dark glass input field with icon prefix and focus glow.
 */
export const AuthInput = ({
  id,
  label,
  type = 'text',
  value,
  onChange,
  placeholder,
  icon,
  name,
  autoComplete,
  required = false,
  isPassword = false,
}) => {
  const [visible, setVisible] = useState(false);
  const inputType = isPassword ? (visible ? 'text' : 'password') : type;

  return (
    <div className="space-y-1.5">
      <label
        htmlFor={id}
        className="block text-[11px] font-semibold uppercase tracking-wider text-white/60"
      >
        {label}
      </label>
      <div className="group relative flex items-center rounded-2xl border border-white/10 bg-white/[0.06] backdrop-blur-md transition-all duration-200 focus-within:border-fuchsia-400/60 focus-within:bg-white/[0.11] focus-within:ring-4 focus-within:ring-purple-500/20 hover:border-white/20">
        {icon && (
          <span className="pl-3.5 text-white/45 transition-colors group-focus-within:text-fuchsia-300 flex items-center">
            {icon}
          </span>
        )}
        <input
          id={id}
          name={name}
          type={inputType}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
          required={required}
          className="w-full bg-transparent px-3.5 py-3 text-sm font-medium text-white placeholder-white/35 border-0 focus:outline-none focus:ring-0"
        />
        {isPassword && (
          <button
            type="button"
            tabIndex={-1}
            onClick={() => setVisible((prev) => !prev)}
            className="pr-3.5 text-white/45 hover:text-white transition-colors flex items-center"
            aria-label={visible ? 'Hide password' : 'Show password'}
          >
            {visible ? (
              <VisibilityOutlinedIcon sx={{ fontSize: 19 }} />
            ) : (
              <VisibilityOffOutlinedIcon sx={{ fontSize: 19 }} />
            )}
          </button>
        )}
      </div>
    </div>
  );
};

const PASSWORD_RULES = [
  { label: '6+ chars', test: (p) => p.length >= 6 },
  { label: 'Uppercase', test: (p) => /[A-Z]/.test(p) },
  { label: 'Lowercase', test: (p) => /[a-z]/.test(p) },
  { label: 'Number', test: (p) => /[0-9]/.test(p) },
  // eslint-disable-next-line no-useless-escape
  { label: 'Symbol', test: (p) => /[ `!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?~]/.test(p) },
];

export const PasswordRequirements = ({ password = '' }) => {
  if (!password) return null;

  return (
    <div className="flex flex-wrap gap-1.5 pt-1 animate-fade-in">
      {PASSWORD_RULES.map((rule) => {
        const passed = rule.test(password);
        return (
          <span
            key={rule.label}
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium transition-all duration-200 ${
              passed
                ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-400/30'
                : 'bg-white/[0.06] text-white/45 border border-white/10'
            }`}
          >
            {passed ? (
              <CheckCircleRoundedIcon sx={{ fontSize: 13 }} className="text-emerald-400" />
            ) : (
              <RadioButtonUncheckedIcon sx={{ fontSize: 12 }} className="text-white/35" />
            )}
            {rule.label}
          </span>
        );
      })}
    </div>
  );
};

/**
 * Dark Glassmorphism Auth Shell over vivid multi-color mesh gradient.
 */
const AuthShell = ({
  title,
  subtitle,
  children,
  footer,
  reverse = false,
  showcaseBadge = 'Glassmorphism Messenger',
  showcaseHeading = 'Private chats with vivid clarity.',
  showcaseSubtext = 'Experience frosted dark glass surfaces, gradient message threads, and built-in Gemini smart replies.',
}) => {
  const ShowcasePanel = (
    <div className="relative hidden lg:flex lg:w-[48%] xl:w-1/2 flex-col justify-between p-10 xl:p-14 text-white select-none">
      {/* Top Pill */}
      <div className="relative z-10 flex items-center justify-between">
        <div className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-white/[0.08] px-3.5 py-1.5 backdrop-blur-xl">
          <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-xs font-semibold text-white/90 tracking-wide">
            {showcaseBadge}
          </span>
        </div>
        <span className="text-xs font-mono text-white/45">NanoChat • Live</span>
      </div>

      {/* Center Floating Glass Messenger Preview (matches reference aesthetic) */}
      <div className="relative z-10 my-auto py-8 space-y-5 max-w-md mx-auto w-full">
        <div className="rounded-3xl border border-white/15 bg-slate-950/55 p-5 shadow-2xl shadow-black/50 backdrop-blur-2xl animate-float-slow">
          {/* macOS Dots + Contact Header */}
          <div className="flex items-center justify-between border-b border-white/10 pb-3.5 mb-4">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5 mr-1">
                <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
              </div>
              <div className="relative">
                <div className="h-9 w-9 rounded-full bg-gradient-to-tr from-sky-400 via-indigo-500 to-rose-500 flex items-center justify-center text-xs font-bold shadow-lg">
                  AM
                </div>
                <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-slate-900 bg-emerald-400" />
              </div>
              <div>
                <p className="text-sm font-bold text-white leading-tight">@alex_morgan</p>
                <p className="text-[11px] text-emerald-400 font-medium">Active now</p>
              </div>
            </div>
            <span className="rounded-full bg-white/10 border border-white/10 px-2.5 py-1 text-[10px] font-semibold text-white/80">
              Private Room
            </span>
          </div>

          {/* Translucent Left + Vibrant Gradient Right Bubbles */}
          <div className="space-y-3">
            <div className="flex justify-start">
              <div className="max-w-[82%] rounded-2xl rounded-bl-sm bg-white/[0.11] border border-white/10 px-3.5 py-2.5 text-xs text-white/95 leading-relaxed">
                How do you like the new dark glass Messenger design? ✨
              </div>
            </div>

            <div className="flex justify-end">
              <div className="max-w-[82%] rounded-2xl rounded-br-sm bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 px-3.5 py-2.5 text-xs text-white shadow-lg shadow-purple-500/25 leading-relaxed">
                I love it tbh! The frosted glassmorphism looks super clean ❤️
              </div>
            </div>

            <div className="flex justify-end">
              <div className="max-w-[82%] rounded-2xl rounded-br-sm bg-gradient-to-r from-pink-500 to-rose-500 px-3.5 py-2.5 text-xs text-white shadow-lg shadow-rose-500/25 leading-relaxed">
                Meet at 7? 🚀
              </div>
            </div>

            <div className="flex items-center gap-2 pt-1">
              <div className="inline-flex items-center gap-1 rounded-full bg-white/10 border border-white/10 px-3 py-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-white/70 animate-bounce [animation-delay:-0.3s]" />
                <span className="h-1.5 w-1.5 rounded-full bg-white/70 animate-bounce [animation-delay:-0.15s]" />
                <span className="h-1.5 w-1.5 rounded-full bg-white/70 animate-bounce" />
              </div>
              <span className="text-[11px] text-white/50">@alex_morgan is typing...</span>
            </div>
          </div>
        </div>

        {/* Floating AI Chip */}
        <div className="ml-auto w-fit rounded-2xl border border-white/15 bg-slate-950/60 px-4 py-2.5 shadow-xl backdrop-blur-2xl flex items-center gap-2.5 animate-float-delayed">
          <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-gradient-to-tr from-blue-500 via-purple-500 to-rose-500 text-white shadow-sm">
            <AutoAwesomeIcon sx={{ fontSize: 15 }} />
          </span>
          <div>
            <p className="text-[11px] font-semibold text-white">Gemini Smart Replies</p>
            <p className="text-[10px] text-white/55">Context-aware &amp; instant rewrite</p>
          </div>
        </div>
      </div>

      {/* Bottom Copy */}
      <div className="relative z-10 space-y-4">
        <div>
          <h2 className="text-2xl xl:text-3xl font-extrabold tracking-tight text-white leading-snug">
            {showcaseHeading}
          </h2>
          <p className="mt-2 text-sm text-white/65 leading-relaxed max-w-md">
            {showcaseSubtext}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-xl bg-white/[0.07] border border-white/10 px-3 py-1.5 text-xs text-white/85 backdrop-blur-md">
            <BoltOutlinedIcon sx={{ fontSize: 15 }} className="text-sky-400" />
            Real-time Sockets
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-xl bg-white/[0.07] border border-white/10 px-3 py-1.5 text-xs text-white/85 backdrop-blur-md">
            <LockOutlinedIcon sx={{ fontSize: 15 }} className="text-emerald-400" />
            Invite-Only Privacy
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-xl bg-white/[0.07] border border-white/10 px-3 py-1.5 text-xs text-white/85 backdrop-blur-md">
            <AutoAwesomeIcon sx={{ fontSize: 15 }} className="text-pink-400" />
            Gemini AI Tools
          </span>
        </div>
      </div>
    </div>
  );

  const FormPanel = (
    <div className="relative flex w-full lg:w-[52%] xl:w-1/2 flex-col justify-center px-5 py-10 sm:px-10 md:px-16 overflow-y-auto">
      <div className="relative z-10 mx-auto w-full max-w-md animate-fade-up">
        {/* Brand Header */}
        <div className="mb-7 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-tr from-blue-500 via-purple-500 to-rose-500 text-white shadow-lg shadow-purple-500/30">
            <ChatBubbleOutlineIcon sx={{ fontSize: 22 }} />
          </div>
          <div>
            <span className="text-lg font-extrabold tracking-tight text-white block leading-none">
              NanoChat
            </span>
            <span className="text-[11px] font-medium text-white/50">
              Dark Glass Messenger
            </span>
          </div>
        </div>

        {/* Frosted Dark Glass Card */}
        <div className="rounded-3xl border border-white/15 bg-slate-950/55 p-7 sm:p-8 shadow-2xl shadow-black/50 backdrop-blur-2xl">
          <div className="mb-6">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              {title}
            </h1>
            <p className="mt-1.5 text-sm text-white/60 leading-relaxed">
              {subtitle}
            </p>
          </div>

          {children}
        </div>

        {footer && <div className="mt-6 text-center text-sm text-white/60">{footer}</div>}
      </div>
    </div>
  );

  return (
    <div className="relative flex min-h-screen w-full overflow-hidden bg-glass-mesh">
      {/* Subtle animated ambient orbs behind the glass */}
      <div className="pointer-events-none absolute -top-28 -left-28 h-96 w-96 rounded-full bg-blue-500/25 blur-3xl animate-blob-drift" />
      <div className="pointer-events-none absolute bottom-0 right-0 h-[28rem] w-[28rem] rounded-full bg-rose-500/20 blur-3xl animate-blob-drift [animation-delay:4s]" />

      {/* Outer Floating Glass Container on Desktop */}
      <div className="relative z-10 flex w-full min-h-screen lg:m-4 lg:min-h-[calc(100vh-2rem)] lg:rounded-3xl lg:border lg:border-white/15 lg:bg-black/25 lg:backdrop-blur-2xl lg:shadow-2xl lg:shadow-black/60 overflow-hidden">
        {reverse ? (
          <>
            {ShowcasePanel}
            <div className="hidden lg:block w-px bg-white/10" />
            {FormPanel}
          </>
        ) : (
          <>
            {FormPanel}
            <div className="hidden lg:block w-px bg-white/10" />
            {ShowcasePanel}
          </>
        )}
      </div>
    </div>
  );
};

export default AuthShell;
