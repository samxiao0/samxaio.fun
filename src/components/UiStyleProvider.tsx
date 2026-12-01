import { createContext, useContext, useEffect, useState } from "react";

export type UiStyle = "minimal" | "neobrutalist" | "ascii";

export const UI_STYLE_ORDER: UiStyle[] = ["minimal", "neobrutalist", "ascii"];

export const UI_STYLE_META: Record<
  UiStyle,
  { label: string; shortLabel: string; description: string }
> = {
  minimal: {
    label: "Minimal",
    shortLabel: "MIN",
    description: "Clean modern portfolio",
  },
  neobrutalist: {
    label: "Brutal",
    shortLabel: "BRU",
    description: "Bold Neo-Brutalist blocks",
  },
  ascii: {
    label: "ASCII",
    shortLabel: "ASC",
    description: "Dark TUI & procedural ASCII",
  },
};

interface UiStyleContextValue {
  uiStyle: UiStyle;
  needsUiPick: boolean;
  setUiStyle: (style: UiStyle) => void;
  cycleUiStyle: () => void;
  pickInitialUi: (style: UiStyle) => void;
  dismissUiPrompt: () => void;
}

const STORAGE_KEY = "samxiao-ui-style";
const ONBOARDED_KEY = "samxiao-ui-picked";

const UiStyleContext = createContext<UiStyleContextValue>({
  uiStyle: "minimal",
  needsUiPick: false,
  setUiStyle: () => undefined,
  cycleUiStyle: () => undefined,
  pickInitialUi: () => undefined,
  dismissUiPrompt: () => undefined,
});

function markOnboarded() {
  try {
    localStorage.setItem(ONBOARDED_KEY, "1");
  } catch {
    // ignore storage errors
  }
}

export function UiStyleProvider({
  children,
  defaultStyle = "minimal",
}: {
  children: React.ReactNode;
  defaultStyle?: UiStyle;
}) {
  const [uiStyle, setUiStyleState] = useState<UiStyle>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === "minimal" || saved === "neobrutalist" || saved === "ascii") {
        return saved;
      }
    } catch {
      // ignore storage errors
    }
    return defaultStyle;
  });

  const [needsUiPick, setNeedsUiPick] = useState<boolean>(() => {
    try {
      return localStorage.getItem(ONBOARDED_KEY) !== "1";
    } catch {
      return false;
    }
  });

  useEffect(() => {
    document.documentElement.dataset.ui = uiStyle;
    try {
      localStorage.setItem(STORAGE_KEY, uiStyle);
    } catch {
      // ignore storage errors
    }
  }, [uiStyle]);

  const setUiStyle = (style: UiStyle) => {
    markOnboarded();
    setNeedsUiPick(false);
    setUiStyleState(style);
  };

  const cycleUiStyle = () => {
    markOnboarded();
    setNeedsUiPick(false);
    setUiStyleState((prev) => {
      const idx = UI_STYLE_ORDER.indexOf(prev);
      return UI_STYLE_ORDER[(idx + 1) % UI_STYLE_ORDER.length];
    });
  };

  const pickInitialUi = (style: UiStyle) => {
    markOnboarded();
    setNeedsUiPick(false);
    setUiStyleState(style);
  };

  const dismissUiPrompt = () => {
    markOnboarded();
    setNeedsUiPick(false);
  };

  return (
    <UiStyleContext.Provider
      value={{
        uiStyle,
        needsUiPick,
        setUiStyle,
        cycleUiStyle,
        pickInitialUi,
        dismissUiPrompt,
      }}
    >
      {children}
    </UiStyleContext.Provider>
  );
}

export function useUiStyle() {
  return useContext(UiStyleContext);
}
