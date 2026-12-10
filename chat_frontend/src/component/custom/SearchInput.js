import React from 'react';
import SearchIcon from '@mui/icons-material/Search';
import CloseIcon from '@mui/icons-material/Close';

const SearchInput = ({ search = '', onchange, onClear, placeholder = 'Search' }) => {
  return (
    <div className="relative w-full">
      <div className="group flex items-center bg-white/[0.07] hover:bg-white/[0.1] focus-within:bg-white/[0.12] focus-within:ring-2 focus-within:ring-purple-400/30 focus-within:border-white/25 border border-white/10 rounded-xl transition-all duration-200">
        <SearchIcon
          sx={{ fontSize: 18 }}
          className="text-white/40 group-focus-within:text-white/80 transition-colors ml-3"
        />
        <input
          type="text"
          id="search"
          placeholder={placeholder}
          className="w-full py-2 px-2.5 bg-transparent text-xs sm:text-sm font-medium text-white placeholder-white/40 border-0 focus:outline-none focus:ring-0"
          value={search}
          onChange={onchange}
        />
        {search && (
          <button
            type="button"
            onClick={onClear}
            className="mr-2 p-1 text-white/50 hover:text-white rounded-full hover:bg-white/10 transition-all"
            aria-label="Clear search"
          >
            <CloseIcon sx={{ fontSize: 15 }} />
          </button>
        )}
      </div>
    </div>
  );
};

export default SearchInput;
