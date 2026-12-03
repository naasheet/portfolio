import type { App } from "@/content/room";
import { AppIcon } from "./AppIcon";

/** The apps inside the laptop or phone (R2.1): five icons with their names, evenly spread. */
export function AppRow({ apps, size = "sm" }: { apps: readonly App[]; size?: "sm" | "md" }) {
  return (
    <ul className="grid grid-cols-5 gap-1">
      {apps.map((app) => (
        <li key={app.name} className="flex min-w-0 flex-col items-center gap-1">
          <AppIcon icon={app.icon} size={size} />
          <span className="w-full truncate text-center text-caption-2 text-text-secondary">
            {app.name}
          </span>
        </li>
      ))}
    </ul>
  );
}
