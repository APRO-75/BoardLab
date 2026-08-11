import { useEffect, useRef, useState, type ReactNode } from "react";

type ToolButtonProps = {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
  title: string;
  description: string;
};

export function ToolButton({ active, onClick, children, title, description }: ToolButtonProps) {
  const [showTooltip, setShowTooltip] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleMouseEnter = () => {
    timerRef.current = setTimeout(() => {
      setShowTooltip(true);
    }, 3000);
  };

  const handleMouseLeave = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
    setShowTooltip(false);
  };

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  return (
    <div
      style={{ position: "relative" }}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <button
        type="button"
        title={title}
        className={`tool-btn ${active ? "active" : ""}`}
        onClick={onClick}
      >
        {children}
      </button>

      {showTooltip && (
        <div
          style={{
            position: "absolute",
            left: "105%",
            top: "50%",
            transform: "translateY(-50%)",
            zIndex: 9999,
            backgroundColor: "#ffffe1",
            color: "#000000",
            border: "1px solid #7f9db9",
            borderRadius: "3px",
            padding: "5px 8px",
            fontSize: "11px",
            lineHeight: "1.3",
            whiteSpace: "normal",
            width: "160px",
            boxShadow: "2px 2px 6px rgba(0,0,0,0.25)",
            pointerEvents: "none",
          }}
        >
          <strong style={{ display: "block", marginBottom: "2px", color: "#152f54" }}>{title}</strong>
          {description}
        </div>
      )}
    </div>
  );
}
