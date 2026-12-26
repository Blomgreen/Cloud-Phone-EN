/** Naive UI theme overrides aligned with Cloud Phone CSS variables */
export const naiveThemeOverrides = {
  common: {
    // Kept in sync with --primary in main.css: #15803d with white text is 5.02:1 (the old #22c55e was only 2.28:1 with white)
    primaryColor: "#15803d",
    primaryColorHover: "#166534",
    primaryColorPressed: "#14532d",
    primaryColorSuppl: "#15803d",
    borderRadius: "0.65rem",
    borderRadiusSmall: "0.55rem",
    fontSize: "13px",
    fontSizeSmall: "12px",
    heightMedium: "36px",
    heightSmall: "32px",
  },
  Button: {
    // Primary button text is fixed white: 5.02:1 on #15803d, meeting AA
    textColorPrimary: "#ffffff",
    borderRadiusMedium: "0.65rem",
    borderRadiusSmall: "0.55rem",
    fontWeightStrong: "600",
  },
  Card: {
    borderRadius: "0.75rem",
  },
  Collapse: {
    titleFontSize: "13px",
    titleFontWeight: "600",
  },
  Form: {
    labelFontSizeTop: "13px",
    labelFontWeight: "500",
  },
  Input: {
    borderRadius: "0.65rem",
  },
  Tabs: {
    tabBorderRadius: "0.55rem",
    tabFontWeightActive: "600",
    tabGapMediumLine: "0.35rem",
    tabPaddingMediumLine: "0.35rem",
  },
  Tag: {
    borderRadius: "999px",
  },
};
