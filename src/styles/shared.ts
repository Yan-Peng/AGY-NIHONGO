import * as stylex from "@stylexjs/stylex";

import {
  breakpoints,
  colors,
  fontSizes,
  radii,
  shadows,
  spacing,
} from "@/styles/tokens.stylex";

export const sharedStyles = stylex.create({
  btn: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    paddingTop: 9,
    paddingBottom: 9,
    paddingLeft: 16,
    paddingRight: 16,
    minHeight: 40,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: {
      default: colors.borderHairline,
      ":hover": colors.borderStrong,
    },
    backgroundColor: {
      default: colors.bgSurface,
      ":hover": colors.bgSurfaceSubtle,
    },
    color: colors.textPrimary,
    fontSize: fontSizes.sm,
    fontWeight: 600,
    transitionProperty: "background-color, border-color, color, opacity",
    transitionDuration: "150ms",
    transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
  },
  btnPrimary: {
    backgroundColor: {
      default: colors.indigo,
      ":hover": colors.indigoHover,
    },
    borderColor: {
      default: colors.indigo,
      ":hover": colors.indigoHover,
    },
    color: colors.textInverse,
  },
  btnSubtle: {
    backgroundColor: {
      default: colors.bgSurfaceSubtle,
      ":hover": colors.bgSurfaceHover,
    },
    borderColor: {
      default: "transparent",
      ":hover": colors.borderHairline,
    },
  },
  btnCompact: {
    paddingTop: 4,
    paddingBottom: 4,
    paddingLeft: 12,
    paddingRight: 12,
    minHeight: 32,
    fontSize: fontSizes.xs,
  },
  btnDisabled: {
    opacity: 0.45,
    cursor: "not-allowed",
  },

  audioBtn: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    width: {
      default: 36,
      [breakpoints.mobile]: 40,
    },
    height: {
      default: 36,
      [breakpoints.mobile]: 40,
    },
    borderRadius: "50%",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: {
      default: colors.borderHairline,
      ":hover": colors.indigoBorder,
    },
    backgroundColor: {
      default: colors.bgSurface,
      ":hover": colors.indigoSoft,
    },
    color: colors.indigo,
    flexShrink: 0,
    transform: {
      default: "scale(1)",
      ":hover": "scale(1.05)",
    },
    transitionProperty: "background-color, border-color, color, transform",
    transitionDuration: "150ms",
    transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
  },
  audioBtnSpeaking: {
    backgroundColor: {
      default: colors.indigo,
      ":hover": colors.indigo,
    },
    borderColor: {
      default: colors.indigo,
      ":hover": colors.indigo,
    },
    color: colors.textInverse,
  },

  toggleChip: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: {
      default: 6,
      [breakpoints.mobile]: 5,
    },
    paddingTop: {
      default: 6,
      [breakpoints.mobile]: 7,
    },
    paddingBottom: {
      default: 6,
      [breakpoints.mobile]: 7,
    },
    paddingLeft: {
      default: 12,
      [breakpoints.mobile]: 6,
    },
    paddingRight: {
      default: 12,
      [breakpoints.mobile]: 6,
    },
    minHeight: {
      default: "auto",
      [breakpoints.mobile]: 36,
    },
    borderRadius: radii.pill,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: {
      default: colors.borderHairline,
      ":hover": colors.borderStrong,
    },
    backgroundColor: colors.bgSurface,
    color: {
      default: colors.textSecondary,
      ":hover": colors.textPrimary,
    },
    fontSize: {
      default: fontSizes.xs,
      [breakpoints.mobile]: "0.76rem",
    },
    fontWeight: 500,
    whiteSpace: "nowrap",
    transitionProperty: "background-color, border-color, color",
    transitionDuration: "150ms",
    transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
  },
  toggleChipActive: {
    backgroundColor: colors.indigoSoft,
    borderColor: colors.indigoBorder,
    color: colors.indigo,
  },
  chipIndicator: {
    width: 7,
    height: 7,
    borderRadius: "50%",
    backgroundColor: colors.borderStrong,
    flexShrink: 0,
    transitionProperty: "background-color",
    transitionDuration: "150ms",
    transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
  },
  chipIndicatorActive: {
    backgroundColor: colors.indigo,
  },

  sectionToolbar: {
    display: "flex",
    flexDirection: {
      default: "row",
      [breakpoints.mobile]: "column",
    },
    alignItems: {
      default: "center",
      [breakpoints.mobile]: "stretch",
    },
    justifyContent: "space-between",
    gap: spacing.s3,
    marginBottom: {
      default: spacing.s5,
      [breakpoints.mobile]: spacing.s4,
    },
    flexWrap: "wrap",
  },
  segmentedControl: {
    display: {
      default: "inline-flex",
      [breakpoints.mobile]: "grid",
    },
    gridTemplateColumns: {
      default: "none",
      [breakpoints.mobile]: "repeat(2, minmax(0, 1fr))",
    },
    width: {
      default: "auto",
      [breakpoints.mobile]: "100%",
    },
    paddingTop: 3,
    paddingBottom: 3,
    paddingLeft: 3,
    paddingRight: 3,
    borderRadius: radii.sm,
    backgroundColor: colors.bgSurfaceSubtle,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: colors.borderHairline,
  },
  segmentedBtn: {
    paddingTop: {
      default: 7,
      [breakpoints.mobile]: 9,
    },
    paddingBottom: {
      default: 7,
      [breakpoints.mobile]: 9,
    },
    paddingLeft: {
      default: 14,
      [breakpoints.mobile]: 10,
    },
    paddingRight: {
      default: 14,
      [breakpoints.mobile]: 10,
    },
    minHeight: {
      default: "auto",
      [breakpoints.mobile]: 38,
    },
    borderWidth: 0,
    borderStyle: "none",
    borderRadius: 4,
    backgroundColor: "transparent",
    color: colors.textSecondary,
    fontSize: fontSizes.sm,
    fontWeight: 600,
    transitionProperty: "background-color, color, box-shadow",
    transitionDuration: "150ms",
    transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
  },
  segmentedBtnActive: {
    backgroundColor: colors.bgSurface,
    color: colors.textPrimary,
    boxShadow: shadows.xs,
  },

  filterGroup: {
    display: "flex",
    alignItems: "center",
    gap: spacing.s2,
    flexWrap: {
      default: "wrap",
      [breakpoints.mobile]: "nowrap",
    },
    overflowX: {
      default: "visible",
      [breakpoints.mobile]: "auto",
    },
    paddingBottom: {
      default: 0,
      [breakpoints.mobile]: 2,
    },
  },
  filterPill: {
    paddingTop: {
      default: 6,
      [breakpoints.mobile]: 7,
    },
    paddingBottom: {
      default: 6,
      [breakpoints.mobile]: 7,
    },
    paddingLeft: {
      default: 12,
      [breakpoints.mobile]: 13,
    },
    paddingRight: {
      default: 12,
      [breakpoints.mobile]: 13,
    },
    minHeight: {
      default: "auto",
      [breakpoints.mobile]: 34,
    },
    borderRadius: radii.pill,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: {
      default: colors.borderHairline,
      ":hover": colors.borderStrong,
    },
    backgroundColor: colors.bgSurface,
    color: {
      default: colors.textSecondary,
      ":hover": colors.textPrimary,
    },
    fontSize: fontSizes.xs,
    fontWeight: 500,
    whiteSpace: "nowrap",
    flexShrink: 0,
    transitionProperty: "background-color, border-color, color",
    transitionDuration: "150ms",
    transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
  },
  filterPillActive: {
    backgroundColor: colors.textPrimary,
    borderColor: colors.textPrimary,
    color: colors.textInverse,
  },

  posTag: {
    display: "inline-block",
    paddingTop: 3,
    paddingBottom: 3,
    paddingLeft: 9,
    paddingRight: 9,
    borderRadius: radii.pill,
    backgroundColor: colors.bgSurfaceSubtle,
    color: colors.textSecondary,
    fontSize: "0.72rem",
    fontWeight: 600,
    whiteSpace: "nowrap",
  },
  masterBtn: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    paddingTop: 6,
    paddingBottom: 6,
    paddingLeft: {
      default: 11,
      [breakpoints.mobile]: 12,
    },
    paddingRight: {
      default: 11,
      [breakpoints.mobile]: 12,
    },
    minHeight: {
      default: 34,
      [breakpoints.mobile]: 36,
    },
    borderRadius: radii.sm,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: {
      default: colors.borderHairline,
      ":hover": colors.matcha,
    },
    backgroundColor: colors.bgSurface,
    color: {
      default: colors.textSecondary,
      ":hover": colors.matcha,
    },
    fontSize: fontSizes.xs,
    fontWeight: 600,
    whiteSpace: "nowrap",
    transitionProperty: "background-color, border-color, color",
    transitionDuration: "150ms",
    transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
  },
  masterBtnActive: {
    backgroundColor: colors.matchaSoft,
    borderColor: colors.matchaBorder,
    color: colors.matcha,
  },

  progressTrack: {
    width: "100%",
    height: 6,
    borderRadius: radii.pill,
    backgroundColor: colors.bgSurfaceSubtle,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: radii.pill,
    backgroundColor: colors.indigo,
    transitionProperty: "width",
    transitionDuration: "260ms",
    transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
  },
});
