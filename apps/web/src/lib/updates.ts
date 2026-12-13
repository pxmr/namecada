// Desktop-only update checks. The updater plugin is registered by the desktop
// shell alone: Android updates come from Obtainium and the APK, and a browser
// has no updater to call. Everything here is a no-op outside desktop Tauri.

function inDesktopShell(): boolean {
	if (typeof window === 'undefined' || !('__TAURI_INTERNALS__' in window)) return false;
	// The rs-plugin is cfg(desktop); Android builds still expose the Tauri
	// internals, so exclude the mobile WebView by user agent.
	return !/Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
}

export const updatesSupported = inDesktopShell();

export interface AvailableUpdate {
	version: string;
	body?: string;
	/** installs the update and restarts the app; resolves only on failure */
	install: () => Promise<void>;
}

// Both header variants mount an AboutMenu, so the quiet startup check is
// shared: force=true (the explicit button) starts a fresh one.
let cached: Promise<AvailableUpdate | null> | null = null;

export function findUpdate(force = false): Promise<AvailableUpdate | null> {
	if (!updatesSupported) return Promise.resolve(null);
	if (force) cached = null;
	cached ??= checkOnce().catch((error: unknown) => {
		cached = null;
		throw error;
	});
	return cached;
}

async function checkOnce(): Promise<AvailableUpdate | null> {
	const { check } = await import('@tauri-apps/plugin-updater');
	const update = await check();
	if (!update) return null;

	return {
		version: update.version,
		body: update.body,
		install: async () => {
			await update.downloadAndInstall();
			const { relaunch } = await import('@tauri-apps/plugin-process');
			await relaunch();
		}
	};
}
