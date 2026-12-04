/*
 * tictacOS's strings (R2.3): the laptop's desktop OS. Its own file, like content/terminal.ts, so
 * only the laptop's chunks load it. Names follow CLAUDE.md's R2 brand rule (tictacOS Rainier,
 * Files, Orchard, About This Cherry); nothing here is a real product's name or mark.
 * TODO(content): review every line (the jokes in `about` especially).
 */

export type MenuName = string;

export const tictacCopy = {
  os: "tictacOS",
  release: "tictacOS Rainier",
  /** The app name in the menu bar when no window is open (the desktop itself). */
  desktop: "Files",
  apps: {
    files: "Files",
    orchard: "Orchard",
    about: "About This Cherry",
    settings: "System Settings",
    terminal: "Terminal",
  },
  /** Each app's menus after its bold name (the board's menu bars). */
  menus: {
    files: ["File", "Edit", "View", "Go", "Window", "Help"],
    orchard: ["File", "Edit", "View", "History", "Bookmarks", "Window", "Help"],
    about: ["File", "Edit", "View", "Window", "Help"],
    settings: ["File", "Edit", "View", "Window", "Help"],
    terminal: ["Shell", "Edit", "View", "Window", "Help"],
  } satisfies Record<string, readonly MenuName[]>,
  /** Items inside the menus. */
  items: {
    closeWindow: "Close Window",
    minimise: "Minimise",
    zoom: "Zoom",
    bringAll: "Bring All to Front",
    newWindow: "New Window",
    undo: "Undo",
    redo: "Redo",
    cut: "Cut",
    copy: "Copy",
    paste: "Paste",
    selectAll: "Select All",
    asIcons: "as Icons",
    asList: "as List",
    enterFullScreen: "Enter Full Screen",
    projects: "Projects",
    caseStudies: "Case studies",
    sideProjects: "Side projects",
    back: "Back",
    forward: "Forward",
    reload: "Reload Page",
    showHistory: "Show All History",
    bookmarks: "Show Bookmarks",
    newShellWindow: "New Window",
    clear: "Clear to Start",
    help: "tictacOS Help",
    shortcuts: "Keyboard Shortcuts",
  },
  /** The cherry menu (board: "The cherry menu"). */
  cherry: {
    label: "Cherry menu",
    about: "About This Cherry",
    settings: "System Settings…",
    recent: "Recent Items",
    forceQuit: "Force Quit…",
    sleep: "Sleep",
    restart: "Restart…",
    putDown: "Put the laptop down",
  },
  status: {
    nowPlaying: "Now playing",
    nothingPlaying: "Nothing playing",
    battery: "Battery",
    wifi: "Wi-Fi",
    spotlight: "Spotlight",
    controlCentre: "Control Centre",
    clock: "Date and time",
    theme: "Dark appearance",
    sound: "Sound",
    hand: "Hand mode",
  },
  dock: {
    label: "Dock",
    resume: "Résumé",
    mail: "Mail",
    smokify: "Smokify",
    joystation: "JoyStation",
    tony: "Tony",
    putDown: "Put the laptop down",
    trash: "Trash",
  },
  window: {
    close: "Close",
    minimise: "Minimise",
    zoom: "Zoom",
  },
  login: {
    hint: "Press Return",
    guest: "Guest login · no password",
    enter: "Log in",
  },
  sleep: "Click or press any key to wake",
  files: {
    title: "Projects",
    favourites: "Favourites",
    locations: "Locations",
    tags: "Tags",
    recents: "Recents",
    downloads: "Downloads",
    laptop: "Nasheet's Laptop",
    caseStudy: "Case study",
    sideProject: "Side project",
    back: "Back",
    forward: "Forward",
    grid: "Icons",
    list: "List",
    share: "Share",
    search: "Search",
    /** "4 items · 1 case study · press Space to preview, Return to open" */
    footer: (items: number, studies: number) =>
      `${items} ${items === 1 ? "item" : "items"} · ${studies} ${
        studies === 1 ? "case study" : "case studies"
      } · press Space to preview, Return to open`,
    empty: "Nothing here yet.",
    name: "Name",
    kind: "Kind",
    year: "Year",
    tag: "Tag",
  },
  /** Quick Look (Space in Files; board: "Quick Look (Space)"). */
  quickLook: {
    title: (name: string, kind: string) => `${name} — ${kind}`,
    open: "Open in Orchard",
    site: "Open the site",
    repo: "Open the repo",
    close: "Close Quick Look",
  },
  about: {
    /** The rows of the small About window (board: "About This Cherry — Skills"). */
    chip: "Chip",
    chipValue: "N1 Pro · full-stack + AI",
    memory: "Memory",
    memoryValue: (years: number) =>
      `${years} ${years === 1 ? "year" : "years"} of shipping`,
    disk: "Startup disk",
    diskValue: "tictacOS Rainier",
    basedIn: "Based in",
    serial: "Serial",
    more: "More Info…",
    legal: "™ and © 2026 Nasheet. All rights reserved.",
  },
  orchard: {
    address: "Address",
    /** Until R2.3 part 2 puts the case study inside. */
    loading: "Loading…",
    resume: "Résumé",
  },
  terminal: {
    title: (cols: number, rows: number) => `nasheet — -zsh — ${cols}×${rows}`,
  },
};
