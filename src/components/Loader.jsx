import React from 'react';
import { Loader2 } from 'lucide-react';

const Loader = ({ className = "min-h-[50vh]", size = "w-10 h-10", inline = false }) => {
  if (inline) {
    return (
      <Loader2
        className={`${size} animate-spin text-[#00A6E3] inline-block shrink-0 ${className !== "min-h-[50vh]" ? className : ""}`}
      />
    );
  }

  return (
    <div className={`flex w-full items-center justify-center ${className}`}>
      <Loader2 className={`${size} animate-spin text-[#00A6E3]`} />
    </div>
  );
};

export default Loader;
