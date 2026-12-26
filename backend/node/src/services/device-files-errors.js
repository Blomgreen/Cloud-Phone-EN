export function createListDirectoryError(error, devicePath) {
  const detail = [error?.stderr, error?.stdout, error?.message].filter(Boolean).join("\n");
  const normalized = detail.trim();

  if (/permission denied|eacces|not permitted|access denied|权限/i.test(normalized)) {
    return new Error("Insufficient permissions to access this directory");
  }

  if (/no such file|not found|no such file or directory/i.test(normalized)) {
    return new Error("Directory does not exist");
  }

  if (normalized) {
    return new Error(normalized);
  }

  return new Error(`Unable to read directory: ${devicePath}`);
}
