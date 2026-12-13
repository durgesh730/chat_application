import React, { useState, useEffect, useCallback } from 'react';
import CloseIcon from '@mui/icons-material/Close';
import SearchIcon from '@mui/icons-material/Search';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import fetcher from '../../helper/fetcher';

const RECENT_STICKERS_KEY = 'nanochat_recent_mssgs_stickers';

const QUICK_CATEGORIES = [
  { id: 'trending', label: 'Popular', icon: '🔥', query: '' },
  { id: 'thanks', label: 'Thanks', icon: '🙏', query: 'thanks' },
  { id: 'love', label: 'Love', icon: '❤️', query: 'love' },
  { id: 'laugh', label: 'Laugh', icon: '😂', query: 'laugh' },
  { id: 'hi', label: 'Hello', icon: '👋', query: 'hi' },
  { id: 'party', label: 'Party', icon: '🎉', query: 'party' },
  { id: 'sad', label: 'Sad', icon: '🥺', query: 'sad' },
  { id: 'ok', label: 'OK', icon: '👍', query: 'ok' },
];

/**
 * Fallback local SVG stickers for any previously sent legacy sticker messages.
 */
export const STICKER_PACKS = [
  {
    id: 'legacy',
    name: 'Classic',
    icon: '💟',
    stickers: [
      {
        id: 'wa-hi',
        label: 'HI!',
        render: () => (
          <svg viewBox="0 0 140 140" className="w-full h-full">
            <g transform="rotate(-7 70 70)">
              <path
                d="M24 34 C24 22 34 16 46 16 H104 C118 16 126 24 126 38 V78 C126 92 118 100 104 100 H58 L32 120 L38 100 H36 C26 100 24 90 24 78 Z"
                fill="#38bdf8"
                stroke="#ffffff"
                strokeWidth="7"
                strokeLinejoin="round"
              />
              <text
                x="75"
                y="72"
                textAnchor="middle"
                fill="#ffffff"
                fontSize="36"
                fontWeight="900"
                fontFamily="sans-serif"
              >
                HI!
              </text>
            </g>
          </svg>
        ),
      },
      {
        id: 'wa-big-heart',
        label: 'Love',
        render: () => (
          <svg viewBox="0 0 140 140" className="w-full h-full">
            <path
              d="M70 118 C70 118 18 86 18 50 C18 30 34 18 51 18 C61 18 67 24 70 31 C73 24 79 18 89 18 C106 18 122 30 122 50 C122 86 70 118 70 118 Z"
              fill="#f43f5e"
              stroke="#ffffff"
              strokeWidth="7"
              strokeLinejoin="round"
            />
          </svg>
        ),
      },
    ],
  },
];

const LEGACY_STICKERS = STICKER_PACKS.flatMap((p) => p.stickers);

export const getStickerById = (id) => {
  if (!id) return null;
  const normalized = String(id).replace(/^sticker:/, '');
  return LEGACY_STICKERS.find((s) => s.id === normalized) || null;
};

export const StickerGraphic = ({ sticker, size = 'md' }) => {
  if (!sticker) return null;
  const dims =
    size === 'lg'
      ? 'w-32 h-32 sm:w-36 sm:h-36'
      : 'w-14 h-14 sm:w-16 sm:h-16';

  return (
    <div
      className={`${dims} select-none drop-shadow-[0_8px_18px_rgba(0,0,0,0.45)] transition-transform duration-200 hover:scale-105`}
    >
      {sticker.render()}
    </div>
  );
};

const StickerPicker = ({ onSelectSticker, onSwitchToEmoji, onClose }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('trending');
  const [stickers, setStickers] = useState([]);
  const [recentStickers, setRecentStickers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(null);
  const [offset, setOffset] = useState(0);
  const [hasMore, setHasMore] = useState(false);

  // Load recent stickers from localStorage
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(RECENT_STICKERS_KEY) || '[]');
      if (Array.isArray(saved)) {
        setRecentStickers(saved);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const fetchStickers = useCallback(async (q, nextOffset = 0, append = false) => {
    if (append) {
      setLoadingMore(true);
    } else {
      setLoading(true);
    }
    setError(null);

    try {
      const res = await fetcher.get('/message/stickers', {
        params: {
          q: q || '',
          limit: 24,
          offset: nextOffset,
        },
      });

      if (res.data?.success && Array.isArray(res.data.data)) {
        setStickers((prev) => (append ? [...prev, ...res.data.data] : res.data.data));
        setHasMore(Boolean(res.data.hasMore));
        setOffset(nextOffset + res.data.data.length);
      }
    } catch (err) {
      console.error('[StickerPicker Error]:', err);
      setError(err.response?.data?.message || 'Could not load stickers');
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, []);

  // Debounced fetch when searchQuery or activeCategory changes
  useEffect(() => {
    if (activeCategory === 'recent' && !searchQuery.trim()) {
      return;
    }

    const catObj = QUICK_CATEGORIES.find((c) => c.id === activeCategory);
    const effectiveQuery = searchQuery.trim() || catObj?.query || '';

    const timer = setTimeout(() => {
      fetchStickers(effectiveQuery, 0, false);
    }, searchQuery.trim() ? 300 : 0);

    return () => clearTimeout(timer);
  }, [searchQuery, activeCategory, fetchStickers]);

  const handleSelect = (sticker) => {
    try {
      const nextRecents = [
        sticker,
        ...recentStickers.filter((item) => item.id !== sticker.id),
      ].slice(0, 16);
      setRecentStickers(nextRecents);
      localStorage.setItem(RECENT_STICKERS_KEY, JSON.stringify(nextRecents));
    } catch {
      // ignore storage errors
    }
    onSelectSticker(sticker);
  };

  const handleLoadMore = () => {
    const catObj = QUICK_CATEGORIES.find((c) => c.id === activeCategory);
    const effectiveQuery = searchQuery.trim() || catObj?.query || '';
    fetchStickers(effectiveQuery, offset, true);
  };

  const isRecentView = activeCategory === 'recent' && !searchQuery.trim();
  const displayedStickers = isRecentView ? recentStickers : stickers;

  return (
    <div className="absolute bottom-20 left-3 z-50 w-80 sm:w-[375px] bg-slate-950/90 backdrop-blur-2xl rounded-3xl shadow-2xl shadow-black/60 border border-white/15 p-3.5 animate-pop-in text-white select-none">
      {/* Top Switcher: Emoji | Stickers */}
      <div className="flex items-center justify-between pb-2.5 border-b border-white/10 mb-2.5">
        <div className="flex items-center gap-1 bg-white/[0.06] p-1 rounded-xl border border-white/10">
          {onSwitchToEmoji && (
            <button
              type="button"
              onClick={onSwitchToEmoji}
              className="px-3 py-1 rounded-lg text-xs font-semibold text-white/60 hover:text-white transition-colors"
            >
              😊 Emoji
            </button>
          )}
          <span className="px-3 py-1 rounded-lg text-xs font-bold bg-white/15 text-white shadow-xs">
            💟 Stickers
          </span>
        </div>

        <button
          onClick={onClose}
          type="button"
          className="text-white/50 hover:text-white p-1 rounded-full hover:bg-white/10 transition-colors"
        >
          <CloseIcon sx={{ fontSize: 16 }} />
        </button>
      </div>

      {/* Search Input */}
      <div className="relative mb-2.5">
        <div className="flex items-center bg-white/[0.07] focus-within:bg-white/[0.11] border border-white/10 focus-within:border-pink-400/50 rounded-xl px-2.5 transition-all">
          <SearchIcon sx={{ fontSize: 16 }} className="text-white/40 mr-2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search stickers (thanks, love, laugh...)"
            className="w-full py-1.5 bg-transparent text-xs text-white placeholder-white/40 border-0 focus:outline-none focus:ring-0"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="text-white/45 hover:text-white p-0.5"
            >
              <CloseIcon sx={{ fontSize: 14 }} />
            </button>
          )}
        </div>
      </div>

      {/* Quick Category Strip */}
      <div className="flex items-center space-x-1 mb-2.5 pb-2 border-b border-white/10 overflow-x-auto hide-scrollbar">
        <button
          type="button"
          onClick={() => {
            setSearchQuery('');
            setActiveCategory('recent');
          }}
          className={`px-2 py-1 rounded-xl text-xs flex items-center gap-1 whitespace-nowrap transition-all ${
            activeCategory === 'recent' && !searchQuery
              ? 'bg-white/15 text-white font-semibold'
              : 'text-white/50 hover:bg-white/10'
          }`}
          title="Recently used"
        >
          <AccessTimeIcon sx={{ fontSize: 14 }} />
        </button>

        {QUICK_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => {
              setSearchQuery('');
              setActiveCategory(cat.id);
            }}
            className={`px-2.5 py-1 text-xs rounded-xl whitespace-nowrap flex items-center gap-1 transition-all ${
              activeCategory === cat.id && !searchQuery
                ? 'bg-white/15 text-white font-bold shadow-xs'
                : 'text-white/55 hover:bg-white/10'
            }`}
          >
            <span className="text-xs leading-none">{cat.icon}</span>
            <span>{cat.label}</span>
          </button>
        ))}
      </div>

      {/* Stickers Grid */}
      <div className="max-h-60 overflow-y-auto pr-1">
        {loading ? (
          <div className="py-12 flex flex-col items-center justify-center space-y-2 text-white/50">
            <div className="w-6 h-6 border-2 border-pink-400 border-t-transparent rounded-full animate-spin" />
            <span className="text-xs">Loading stickers...</span>
          </div>
        ) : error ? (
          <div className="py-10 text-center text-xs text-rose-300 px-3">
            {error}
          </div>
        ) : displayedStickers.length === 0 ? (
          <div className="py-10 text-center text-xs text-white/45 px-3">
            {isRecentView
              ? 'Send a sticker and it will appear here in Recents!'
              : `No stickers found for "${searchQuery || activeCategory}".`}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-4 gap-2">
              {displayedStickers.map((sticker) => (
                <button
                  key={sticker.id}
                  type="button"
                  onClick={() => handleSelect(sticker)}
                  className="aspect-square flex items-center justify-center p-1.5 rounded-2xl hover:bg-white/10 transition-all duration-150 hover:scale-110 active:scale-95"
                  title={sticker.name || 'Sticker'}
                >
                  <img
                    src={sticker.thumbnailUrl || sticker.posterUrl || sticker.animationUrl}
                    alt={sticker.name || 'Sticker'}
                    className="w-full h-full object-contain drop-shadow-[0_4px_10px_rgba(0,0,0,0.4)]"
                    loading="lazy"
                  />
                </button>
              ))}
            </div>

            {!isRecentView && hasMore && (
              <div className="pt-2.5 pb-1 text-center">
                <button
                  type="button"
                  onClick={handleLoadMore}
                  disabled={loadingMore}
                  className="px-4 py-1.5 rounded-xl bg-white/[0.08] hover:bg-white/[0.15] border border-white/10 text-[11px] font-semibold text-white/80 transition-colors disabled:opacity-50"
                >
                  {loadingMore ? 'Loading...' : 'Load more stickers'}
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Provider Attribution */}
      <div className="pt-2 mt-1.5 border-t border-white/10 flex items-center justify-between text-[10px] text-white/35 px-1">
        <span>Animated Stickers</span>
        <span>mssgs-stickers.com</span>
      </div>
    </div>
  );
};

export default StickerPicker;
