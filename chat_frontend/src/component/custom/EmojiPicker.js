import React, { useState } from 'react';

const EMOJI_CATEGORIES = [
  {
    name: 'Smileys',
    emojis: ['😀', '😃', '😄', '😁', '😆', '😅', '😂', '🤣', '😊', '😇', '🙂', '😉', '😌', '😍', '🥰', '😘', '😋', '😜', '🤪', '😎', '🤩', '🥳', '😏', '😒', '😞', '😔', '😟', '😕', '🥺', '😢', '😭', '😤', '😡', '🤯', '😳', '🥵', '🥶', '😱', '🤫', '🤔'],
  },
  {
    name: 'Gestures',
    emojis: ['👍', '👎', '👏', '🙌', '👐', '🤝', '👊', '✊', '🤛', '🤜', '🤞', '✌️', '🤟', '🤘', '👌', '🤌', '👈', '👉', '👆', '👇', '☝️', '✋', '🤚', '🖐️', '🖖', '👋', '🤙', '💪', '🙏', '✍️'],
  },
  {
    name: 'Hearts & Love',
    emojis: ['❤️', '🧡', '💛', '💚', '💙', '💜', '🖤', '🤍', '🤎', '💔', '❣️', '💕', '💞', '💓', '💗', '💖', '💘', '💝', '💟', '💌'],
  },
  {
    name: 'Symbols & Fun',
    emojis: ['🔥', '✨', '⭐', '🌟', '💥', '🎉', '🎊', '🎈', '🎁', '🏆', '💯', '🎯', '🚀', '💡', '💬', '👀', '☕', '🍕', '🍻', '☀️', '🌙'],
  },
];

export const QUICK_REACTIONS = ['❤️', '👍', '😂', '😮', '😢', '🔥'];

const EmojiPicker = ({ onSelectEmoji, onClose }) => {
  const [selectedCategory, setSelectedCategory] = useState(0);
  const [search, setSearch] = useState('');

  const currentEmojis = search
    ? EMOJI_CATEGORIES.flatMap((c) => c.emojis).filter((e) => e.includes(search))
    : EMOJI_CATEGORIES[selectedCategory].emojis;

  return (
    <div className="absolute bottom-20 left-3 z-50 w-72 sm:w-80 bg-slate-950/90 backdrop-blur-2xl rounded-3xl shadow-2xl shadow-black/60 border border-white/15 p-3.5 animate-pop-in text-white">
      <div className="flex items-center justify-between pb-2 border-b border-white/10 mb-2">
        <span className="text-xs font-semibold text-white/60 uppercase tracking-wider">
          Emojis
        </span>
        <button
          onClick={onClose}
          type="button"
          className="text-white/50 hover:text-white text-sm p-1 rounded-full hover:bg-white/10"
        >
          ✕
        </button>
      </div>

      {/* Category selector */}
      <div className="flex space-x-1 mb-2 pb-1 border-b border-white/10 overflow-x-auto hide-scrollbar">
        {EMOJI_CATEGORIES.map((cat, idx) => (
          <button
            key={cat.name}
            type="button"
            onClick={() => {
              setSelectedCategory(idx);
              setSearch('');
            }}
            className={`px-2.5 py-1 text-xs rounded-lg whitespace-nowrap transition-colors ${
              selectedCategory === idx && !search
                ? 'bg-white/15 text-white font-semibold'
                : 'text-white/50 hover:bg-white/10'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Emoji grid */}
      <div className="grid grid-cols-7 gap-1 max-h-48 overflow-y-auto pr-1">
        {currentEmojis.map((emoji, index) => (
          <button
            key={`${emoji}-${index}`}
            type="button"
            onClick={() => {
              onSelectEmoji(emoji);
            }}
            className="w-9 h-9 flex items-center justify-center text-xl rounded-lg hover:bg-white/15 hover:scale-125 transition-transform"
          >
            {emoji}
          </button>
        ))}
      </div>
    </div>
  );
};

export default EmojiPicker;
