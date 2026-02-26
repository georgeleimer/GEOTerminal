"use client";

interface PanelWrapperProps {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}

export default function PanelWrapper({
  title,
  onClose,
  children,
}: PanelWrapperProps) {
  return (
    <div className="flex flex-col h-full bg-geo-bg-panel border border-geo-border rounded overflow-hidden">
      <div className="drag-handle flex items-center justify-between px-3 h-8 bg-geo-bg-secondary border-b border-geo-border cursor-move shrink-0">
        <span className="text-geo-text-secondary text-xs font-medium tracking-wide">
          {title}
        </span>
        <button
          onClick={onClose}
          className="text-geo-text-muted hover:text-geo-accent-red text-xs leading-none w-5 h-5 flex items-center justify-center rounded hover:bg-geo-bg-panel transition-colors"
        >
          &times;
        </button>
      </div>
      <div className="flex-1 overflow-auto p-3">{children}</div>
    </div>
  );
}
