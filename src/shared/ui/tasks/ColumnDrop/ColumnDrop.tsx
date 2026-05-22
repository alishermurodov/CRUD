import React from 'react';
import { useDroppable } from '@dnd-kit/core';

interface ColumnDropProps {
  id: string;
  stackName: string;
  children: React.ReactNode;
}

export const ColumnDrop: React.FC<ColumnDropProps> = ({ id, stackName, children }) => {
  const { setNodeRef, isOver } = useDroppable({
    id: id,
    data: {
      stackName: stackName,
    },
  });

  return (
    <div 
      ref={setNodeRef}
      className={`transition-all duration-200 ${isOver ? 'ring-2 ring-blue-500 ring-opacity-50 rounded-lg' : ''}`}
    >
      {children}
    </div>
  );
};