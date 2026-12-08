import { detectSolidMajor, fetchVersionOrExit, requireConfig, solidMajorOf } from "../config.js";
import { install } from "./install.js";

interface UpdateOptions {
  interactive?: boolean;
  force?: boolean;
}

export async function update(cwd: string, options: UpdateOptions = {}): Promise<void> {
  const config = requireConfig(cwd);

  const currentVersion = config.componentsVersion ?? "(not set)";
  console.log(`Current version: ${currentVersion}`);
  console.log("Checking for updates...");

  // Without a detectable Solid, stay on the line the project already uses.
  const solidMajor =
    detectSolidMajor(cwd) ?? (config.componentsVersion ? solidMajorOf(config.componentsVersion) : null);
  const latestVersion = await fetchVersionOrExit(solidMajor);

  if (currentVersion === latestVersion) {
    console.log(`Already up to date (${currentVersion}).`);
    return;
  }

  console.log(`Updating: ${currentVersion} -> ${latestVersion}`);
  // The config records the new version only once the install has gone through.
  await install(cwd, { interactive: options.interactive, force: options.force, version: latestVersion });
}
