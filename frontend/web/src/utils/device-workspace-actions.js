/** Toolbar buttons above mirror cast viewport. */
export const DEVICE_WORKSPACE_ACTIONS = [
  { id: "recents", label: "Recents", icon: "recents", kind: "cast-navigation", pressHold: true },
  { id: "home", label: "Home", icon: "home", kind: "cast-navigation", pressHold: true },
  { id: "back", label: "Back", icon: "arrow-left", kind: "cast-navigation", pressHold: true },
  { id: "screen-off", label: "Screen off", icon: "screen-off", kind: "cast-navigation", pressHold: false },
  { id: "power", label: "Power", icon: "power", kind: "cast-navigation", pressHold: true },
  {
    id: "rotate",
    label: "Rotate",
    icon: "rotate",
    kind: "cast-navigation",
    pressHold: false,
    title: "Rotate the preview 90° clockwise (syncs with Preview Rotation on the left)",
  },
  {
    id: "volume",
    label: "Volume",
    icon: "volume",
    kind: "volume-menu",
    pressHold: false,
    title: "Click to open volume controls",
  },
  { id: "screenshot", label: "Screenshot", icon: "camera", kind: "screenshot" },
  {
    id: "record",
    label: "Record",
    icon: "record",
    kind: "record",
    title: "Record the cast: saves MP4 with video, MP3 for audio only",
  },
  {
    id: "paste-clipboard",
    label: "Paste text",
    icon: "clipboard-paste",
    kind: "paste-clipboard",
    pressHold: false,
    title:
      "Paste this PC's clipboard into the phone: copies it to the phone clipboard and presses Paste. Focus a text field on the phone first",
  },
  {
    id: "files",
    label: "Files",
    icon: "folder",
    kind: "files",
    title: "Browse the device file system (root is /, opens /storage/emulated/0 by default)",
  },
  { id: "apps", label: "Apps", icon: "apps", kind: "apps", title: "List installed apps, install/uninstall, freeze, and export APKs" },
  {
    id: "terminal",
    label: "Terminal",
    icon: "terminal",
    kind: "terminal",
    title: "Interactive ADB Shell terminal (supports Tab, arrow keys, and colored output)",
  },
];

export const VOLUME_SUB_ACTIONS = [
  { id: "volume-up", label: "Increase", icon: "volume-up" },
  { id: "volume-down", label: "Decrease", icon: "volume-down" },
];

export const CAST_NAVIGATION_ACTION_IDS = new Set(
  DEVICE_WORKSPACE_ACTIONS.filter((action) => action.kind === "cast-navigation").map(
    (action) => action.id,
  ),
);
