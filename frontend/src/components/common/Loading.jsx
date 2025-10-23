import React from 'react';
import { Loader2 } from 'lucide-react';

const Loading = ({ text = 'AI is thinking...' }) => {
  return (
    <div className="flex items-center gap-2 text-gray-500 p-2 rounded-lg">
      <Loader2 className="w-4 h-4 animate-spin" />
      <span className="text-sm font-medium">{text}</span>
    </div>
  );
};

export default Loading;