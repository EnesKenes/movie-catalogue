import React from 'react';
import {Film} from 'lucide-react';

const LogoHeader = () => {
  return (
    <div className="text-center mb-10">
      <h1
        className="flex items-center justify-center text-4xl font-bold bg-gradient-primary bg-clip-text text-transparent px-4 py-2 shadow-lg shadow-primary/30 select-none inline-block">
        <Film className="h-10 w-10 text-primary-foreground mr-3"/>
        CinePortal
      </h1>
    </div>
  );
};

export default LogoHeader;
