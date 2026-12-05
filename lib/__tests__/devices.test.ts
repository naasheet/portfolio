import { describe, expect, it } from "vitest";
import { deviceAt, devices, deviceRoutes } from "@/content/devices";
import { roomObjects } from "@/content/room";

describe("deviceAt (R2.2)", () => {
  it.each([
    ["/work", "laptop", "files"],
    ["/work/eco-waste-analyzer", "laptop", "orchard"],
    ["/skills", "laptop", "cherry"],
    ["/about", "phone", "contacts"],
    ["/contact", "phone", "messages"],
    ["/arcade", "controller", "home"],
    ["/arcade/slice", "controller", "slice"],
    ["/arcade/stack", "controller", "stack"],
    ["/arcade/nope", "controller", "home"],
    ["/music", "speaker", "player"],
  ])("%s opens %s / %s", (path, device, app) => {
    expect(deviceAt(path)).toEqual({ device, app });
  });

  it.each(["/", "/terminal", "/credits", "/dev", "/workshop", "/nope"])(
    "%s is outside every device",
    (path) => {
      expect(deviceAt(path)).toBeNull();
    },
  );

  it("takes ?app= when the device has that app, and ignores it otherwise", () => {
    expect(deviceAt("/work", "?app=terminal")).toEqual({
      device: "laptop",
      app: "terminal",
    });
    expect(deviceAt("/work", "app=terminal&stack=react")?.app).toBe("terminal");
    expect(deviceAt("/work", "?app=photos")?.app).toBe("files");
    expect(deviceAt("/about", "?app=photos")?.app).toBe("photos");
  });

  it("cherryOS's Home is /about?app=home, where the desk lands (R2.4)", () => {
    expect(deviceAt("/about", "?app=home")).toEqual({ device: "phone", app: "home" });
    expect(devices.phone.deskApp).toBe("home");
    expect(devices.phone.apps.some((a) => a.id === devices.phone.deskApp)).toBe(true);
  });

  it("every route's default app belongs to its device", () => {
    for (const r of deviceRoutes) {
      const ids = devices[r.device].apps.map((a) => a.id);
      expect(ids).toContain(r.app);
      if (r.nested && r.nested !== "segment") expect(ids).toContain(r.nested);
    }
  });

  it("every desk object that opens a device opens one with a route, or the camera's overlay", () => {
    for (const o of roomObjects) {
      if (o.opens.kind !== "device") continue;
      if (o.opens.device === "camera") expect(devices.camera.route).toBeNull();
      else expect(devices[o.opens.device].route).not.toBeNull();
    }
  });
});
