import React from 'react';
import { CircularProgress } from '@mui/material';

const Loader = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3 animate-fade-in">
      <CircularProgress size={32} sx={{ color: '#ec4899' }} />
      <span className="text-xs font-medium text-white/50">Loading...</span>
    </div>
  );
};

export default Loader;
