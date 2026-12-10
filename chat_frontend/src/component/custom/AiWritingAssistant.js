import React, { useState } from 'react';
import fetcher from '../../helper/fetcher';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import SpellcheckIcon from '@mui/icons-material/Spellcheck';
import LanguageIcon from '@mui/icons-material/Language';
import BusinessCenterOutlinedIcon from '@mui/icons-material/BusinessCenterOutlined';
import SentimentSatisfiedAltIcon from '@mui/icons-material/SentimentSatisfiedAlt';
import ShortTextIcon from '@mui/icons-material/ShortText';
import CheckIcon from '@mui/icons-material/Check';
import CloseIcon from '@mui/icons-material/Close';
import CircularProgress from '@mui/material/CircularProgress';

const WRITING_OPTIONS = [
  {
    id: 'grammar',
    label: 'Correct Grammar',
    description: 'Fix typos, spelling & sentence structure',
    icon: <SpellcheckIcon sx={{ fontSize: 18 }} />,
    color: 'text-emerald-600 bg-emerald-50',
    type: 'correct',
  },
  {
    id: 'improve',
    label: 'Improve English',
    description: 'Enhance vocabulary, flow & clarity',
    icon: <LanguageIcon sx={{ fontSize: 18 }} />,
    color: 'text-indigo-600 bg-indigo-50',
    type: 'rewrite',
    style: 'improve',
  },
  {
    id: 'professional',
    label: 'Make Professional',
    description: 'Courteous, polite, workplace-ready',
    icon: <BusinessCenterOutlinedIcon sx={{ fontSize: 18 }} />,
    color: 'text-blue-600 bg-blue-50',
    type: 'rewrite',
    style: 'professional',
  },
  {
    id: 'friendly',
    label: 'Make Friendly',
    description: 'Warm, upbeat, approachable tone',
    icon: <SentimentSatisfiedAltIcon sx={{ fontSize: 18 }} />,
    color: 'text-amber-600 bg-amber-50',
    type: 'rewrite',
    style: 'friendly',
  },
  {
    id: 'shorten',
    label: 'Shorten Message',
    description: 'Concise, direct, remove fluff',
    icon: <ShortTextIcon sx={{ fontSize: 18 }} />,
    color: 'text-violet-600 bg-violet-50',
    type: 'rewrite',
    style: 'shorten',
  },
];

const AiWritingAssistant = ({ currentMessage, onApply, onClose }) => {
  const [selectedOption, setSelectedOption] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);

  const handleSelectOption = async (option) => {
    const textToProcess = currentMessage?.trim();
    if (!textToProcess) {
      setError('Please type a message in the input box first.');
      return;
    }

    setSelectedOption(option);
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      let res;
      if (option.type === 'correct') {
        res = await fetcher.post('/ai/correct', { message: textToProcess });
        if (res.data?.success) {
          setResult(res.data.corrected);
        }
      } else {
        res = await fetcher.post('/ai/rewrite', {
          message: textToProcess,
          style: option.style,
        });
        if (res.data?.success) {
          setResult(res.data.rewritten);
        }
      }
    } catch (err) {
      console.error('[AI Assistant Error]:', err);
      const errMsg =
        err.response?.data?.message ||
        'Could not generate suggestion. Please check your connection or API key.';
      setError(errMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleUseMessage = () => {
    if (result) {
      onApply(result);
      onClose();
    }
  };

  const handleDiscard = () => {
    setResult(null);
    setSelectedOption(null);
    setError(null);
  };

  return (
    <div className="absolute bottom-20 right-3 sm:right-16 z-40 w-80 sm:w-96 bg-slate-950/90 backdrop-blur-2xl rounded-3xl shadow-2xl shadow-black/60 border border-white/15 p-4 animate-pop-in select-none text-white">
      {/* Header */}
      <div className="flex items-center justify-between pb-2.5 border-b border-white/10 mb-2.5">
        <div className="flex items-center space-x-2">
          <span className="w-6 h-6 rounded-lg bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white flex items-center justify-center shadow-xs">
            <AutoAwesomeIcon sx={{ fontSize: 14 }} />
          </span>
          <span className="text-xs font-bold text-white tracking-tight">
            AI Writing Assistant
          </span>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="text-white/50 hover:text-white p-1 rounded-full hover:bg-white/10 transition-colors"
          title="Close AI Assistant"
        >
          <CloseIcon sx={{ fontSize: 16 }} />
        </button>
      </div>

      {/* Error Banner */}
      {error && (
        <div className="mb-2.5 p-2.5 bg-rose-500/15 border border-rose-400/30 rounded-xl text-xs text-rose-200 flex items-start justify-between">
          <span className="leading-snug">{error}</span>
          <button
            type="button"
            onClick={() => setError(null)}
            className="text-rose-300 hover:text-white ml-1"
          >
            ✕
          </button>
        </div>
      )}

      {/* Loading View */}
      {loading && (
        <div className="py-8 flex flex-col items-center justify-center space-y-3">
          <CircularProgress size={28} sx={{ color: '#ec4899' }} />
          <div className="text-center">
            <p className="text-xs font-semibold text-white">
              Generating with Gemini...
            </p>
            <p className="text-[11px] text-white/50 mt-0.5">
              Refining: &ldquo;{selectedOption?.label}&rdquo;
            </p>
          </div>
        </div>
      )}

      {/* Result Preview View */}
      {!loading && result && (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-semibold text-pink-300 bg-pink-500/15 border border-pink-400/25 px-2 py-0.5 rounded-md">
              {selectedOption?.label}
            </span>
            <span className="text-white/45">Gemini Suggestion</span>
          </div>

          <div className="p-2.5 bg-white/[0.06] border border-white/10 rounded-xl">
            <span className="text-[10px] font-semibold text-white/45 uppercase tracking-wider block mb-1">
              Original
            </span>
            <p className="text-xs text-white/75 line-clamp-3 select-text">
              {currentMessage}
            </p>
          </div>

          <div className="p-2.5 bg-purple-500/15 border border-purple-400/30 rounded-xl">
            <span className="text-[10px] font-semibold text-pink-300 uppercase tracking-wider block mb-1">
              ✨ Suggested
            </span>
            <p className="text-xs font-medium text-white select-text leading-relaxed">
              {result}
            </p>
          </div>

          <div className="flex space-x-2 pt-1">
            <button
              type="button"
              onClick={handleUseMessage}
              className="flex-1 py-2 px-3 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white rounded-xl text-xs font-bold shadow-sm hover:opacity-95 transition-opacity flex items-center justify-center space-x-1"
            >
              <CheckIcon sx={{ fontSize: 15 }} />
              <span>Use This Message</span>
            </button>
            <button
              type="button"
              onClick={handleDiscard}
              className="py-2 px-3 bg-white/10 hover:bg-white/15 text-white/80 rounded-xl text-xs font-semibold transition-colors"
            >
              Discard
            </button>
          </div>
        </div>
      )}

      {/* Options Menu View */}
      {!loading && !result && (
        <div className="space-y-1">
          <p className="text-[11px] text-white/50 mb-1 px-1">
            Choose how you would like Gemini to rewrite your draft:
          </p>
          {WRITING_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => handleSelectOption(opt)}
              className="w-full p-2 rounded-xl flex items-center space-x-2.5 hover:bg-white/[0.09] transition-colors text-left group"
            >
              <span
                className={`w-8 h-8 rounded-lg flex items-center justify-center ${opt.color} shrink-0 group-hover:scale-105 transition-transform`}
              >
                {opt.icon}
              </span>
              <div className="min-w-0 flex-1">
                <span className="text-xs font-semibold text-white block group-hover:text-pink-300 transition-colors">
                  {opt.label}
                </span>
                <span className="text-[11px] text-white/45 block truncate">
                  {opt.description}
                </span>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default AiWritingAssistant;
