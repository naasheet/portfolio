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
  /** Messages until part 2 builds the conversation: the opening and the 4.7 form. */
  messages: {
    name: "Nasheet",
    back: "Home",
    hello: "Hey 👋 I'm Nasheet.",
    ask: "What are we talking about?",
    replies: ["Hiring", "A project", "Just saying hi"],
    field: "cherryMessage",
  },
  /** Apps that arrive in R2.4 part 2. */
  soon: "On its way.",
  homeIndicator: "Go to the home screen",
};
