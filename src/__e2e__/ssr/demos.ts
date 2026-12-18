import { DEMOS } from "../../dev/pages/componentDemos";

/**
 * Without AvatarGroup: only the browser creates the avatars past `max`, to
 * count them, so Solid reports them as missing from the server's HTML.
 */
export const HYDRATED = Object.entries(DEMOS).filter(([name]) => name !== "AvatarGroup");
