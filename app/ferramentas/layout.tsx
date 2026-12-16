import type { ReactNode } from "react";
import "./tools.css";

export default function ToolsLayout({ children }: { children: ReactNode }) {
  return <div className="vi-tool-surface">{children}</div>;
}
