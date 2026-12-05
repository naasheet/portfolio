/*
 * cherryOS's strings (R2.4, the cherryOS board: stuff/reference/r2/R2.4_cherryOS_*). Loaded only
 * with the phone's routes. TODO(content): review every line.
 */

export const cherryCopy = {
  /** Beside the phone in hand (board: "In hand · 700 ms+"). */
  hints: {
    eyebrow: "02 · About · 06 · Contact",
    title: ["My phone.", "Have a look around."],
    body: "Swipe up or click to unlock. My card is in Contacts, and Messages goes straight to me.",
    keys: [
      { key: "Esc", label: "put it down" },
      { key: "2", label: "About me" },
      { key: "6", label: "Messages" },
      { key: "↑", label: "swipe up / home" },
    ],
  },
  /** The way out on a real phone, and the backdrop's name on a laptop. */
  putDown: "Put the phone down",
  lock: {
    unlock: "Unlock the phone",
    notification: {
      from: "Nasheet",
      when: "now",
      body: "Hey 👋 tap to say hi, or swipe up to look around.",
      label: "Message from Nasheet: Hey, tap to say hi. Opens Messages.",
    },
    torch: "Torch",
    camera: "Open Tony, the camera",
    nowPlaying: "Nothing playing",
    play: (title: string) => `Play ${title}`,
    pause: (title: string) => `Pause ${title}`,
  },
  home: {
    search: "Search",
    back: "Back to the desk",
    contacts: "Contacts",
    openCard: "Open my card in Contacts",
  },
  /** Home's app labels (the board's names; the apps' icons are drawn for the site). */
  apps: {
    contacts: "About me",
    messages: "Messages",
    photos: "Photos",
    resume: "Résumé",
    mail: "Mail",
    indore: "Indore",
    calendar: "Calendar",
    settings: "Settings",
    smokify: "Smokify",
    tony: "Tony",
    joystation: "JoyStation",
    links: "Links",
  },
  contacts: {
    back: "Contacts",
    share: "Share",
    shared: "Copied",
    shareTitle: "Nasheet Khan",
    photo: "[Your photo]",
    actions: { message: "message", mail: "mail", resume: "résumé", links: "links" },
    fields: {
      bio: "bio",
      basedIn: "based in",
      studying: "studying",
      openTo: "open to",
      notes: "notes",
      offScreen: "off the screen",
      interests: "into",
      links: "links",
      email: "email",
    },
  },
  /**
   * Messages = Contact (board "Messages — start / typing / sent"): one question at a time. The
   * errors are the 4.7 form's own lines (content/copy.ts contact.sheet.errors).
   */
  messages: {
    name: "Nasheet",
    openCard: "Open Nasheet's card",
    back: "Home",
    hello: "Hey 👋 I'm Nasheet.",
    ask: "What are we talking about?",
    /** The three quick replies → the contact topics. */
    replies: [
      { label: "Hiring", topic: "hiring" },
      { label: "A project", topic: "project" },
      { label: "Just saying hi", topic: "hi" },
    ] as const,
    askName: "Nice. What's your name?",
    askEmail: "And an email I can reply to?",
    askMessage: "Tell me a bit about it.",
    sent: (first: string, email: string) =>
      `Got it, ${first}. I'll reply to ${email} within a day. — Nasheet`,
    delivered: "Delivered",
    sending: "Sending…",
    retry: "Try again",
    again: "Send another",
    againAsk: "Anything else? What's it about?",
    field: "cherryMessage",
    send: "Send",
    attach: "More",
    typing: "Nasheet is typing",
    log: "Conversation with Nasheet",
    pickFirst: "Pick one above first",
  },
  /** The drawn keyboard (in hand only; a real phone uses its own). */
  keyboard: {
    label: "Keyboard",
    shift: "Shift",
    delete: "Delete",
    space: "space",
    numbers: "123",
    letters: "ABC",
    send: "send",
  },
  photos: {
    title: "Photos",
    count: (n: number) => `${n} ${n === 1 ? "item" : "items"}`,
    /** TODO(content): shown until profile.photos has photos. */
    placeholderCount: "[Your photos]",
    subtitle: "desk, places, people",
    placeholder: "[Photo]",
    select: "Select",
    zoom: { years: "Years", months: "Months", days: "Days", all: "All" },
    tabs: { library: "Library", collections: "Collections", search: "Search" },
    collections: { desk: "Desk", places: "Places", people: "People" },
    empty: "Nothing here yet.",
    viewer: { close: "Close", prev: "Previous photo", next: "Next photo", of: (i: number, n: number) => `${i} of ${n}` },
  },
  indore: {
    title: "Indore",
    region: "Madhya Pradesh, India",
    here: "Where I am",
    localTime: "Local time",
    /** "3 h 30 min ahead of you". */
    offset: (text: string) => text,
    ahead: "ahead of you",
    behind: "behind you",
    same: "Same time as you",
    open: "Open in OpenStreetMap",
    mapLabel: "A drawn map of Indore with a pin where I am",
  },
  calendar: {
    title: "Calendar",
    today: "Today",
    weekdays: ["M", "T", "W", "T", "F", "S", "S"],
    availability: "Availability",
    replies: "Replies",
    /** TODO(content): review. */
    repliesLine: "Within a day, usually sooner.",
    noEvents: "No events. Plenty of room for yours.",
  },
  settings: {
    title: "Settings",
    appearance: "Dark appearance",
    sound: "Sound",
    hand: "Hand mode",
    handTouch: "Best on a laptop",
    about: "About",
    general: "General",
    /** About this phone. TODO(content): the jokes. */
    rows: [
      { label: "Name", value: "Nasheet's phone" },
      { label: "Software", value: "cherryOS 1.0" },
      { label: "Built with", value: "Next.js, React, Three.js, GSAP" },
      { label: "Typeface", value: "SF Pro" },
      { label: "Storage", value: "Mostly memes" },
    ],
  },
  links: {
    title: "Links",
    email: "Email",
    resume: "Résumé",
    resumeSub: "PDF",
    elsewhere: "Elsewhere",
  },
  resume: {
    title: "Résumé",
    download: "Download",
    frame: "My résumé (PDF)",
  },
  search: {
    title: "Search",
    placeholder: "Search",
    cancel: "Cancel",
    none: (q: string) => `No results for “${q}”`,
    kinds: { app: "App", field: "My Card", page: "Page", project: "Project", link: "Link" },
    pull: "Pull down for Search",
  },
  /** The back button of an app's header. */
  backHome: "Home",
  homeIndicator: "Go to the home screen",
};
