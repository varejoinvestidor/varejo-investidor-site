"use client";
import { createContext } from "react";
import type { InlineBannerPreset } from "../blocks/editorialBlocks";

export const InlineBannerEditorContext = createContext<{
  language: string;
  existing: ReadonlySet<InlineBannerPreset>;
}>({ language: "pt", existing: new Set() });
