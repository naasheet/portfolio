import localFont from "next/font/local";

/**
 * cherryOS's own face (R2.4, CLAUDE.md §7 device fonts): SF Pro Rounded Bold for the lock screen's
 * clock, as on the board. Declared here so it loads only with the phone. One weight (700),
 * subset to Latin (the OTFs Nasheet supplied are in stuff/fonts-src/, gitignored).
 */
export const sfRounded = localFont({
  src: [
    {
      path: "../../../public/fonts/sf-pro-rounded-700.woff2",
      weight: "700",
      style: "normal",
    },
  ],
  variable: "--font-sf-rounded",
  display: "swap",
  preload: false,
});
