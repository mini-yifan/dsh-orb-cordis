/**
 * Arguments for the bundled Electron helper.
 *
 * On Windows, Chromium's sandboxed GPU process cannot start on some hosts. Electron then exits
 * with 0x80000003 before the helper's JavaScript runs, and the host eventually gives up (#75,
 * #101). The helper renders only local UI and talks to the loopback control socket, so it runs
 * without the Chromium sandbox on Windows. Other platforms keep the sandbox.
 */
export function helperLaunchArgs(platform: NodeJS.Platform, userData: string, main: string): string[] {
  return [
    ...(platform === 'win32' ? ['--no-sandbox'] : []),
    `--user-data-dir=${userData}`,
    main,
  ]
}
