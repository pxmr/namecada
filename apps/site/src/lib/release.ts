// The latest release is resolved at build time, not in the browser: the site
// stays static, makes no third-party request for a visitor, and keeps a strict
// CSP. A failed lookup falls back to the release page, which always exists.

import { REPO } from './constants';
import type { Release } from './types';

type AssetKey = 'universal' | 'arm64' | 'linux' | 'macos' | 'windows' | 'sums';

interface ReleaseManifest {
	version: string;
	page?: string;
	assets?: Partial<Record<AssetKey, string>>;
}

const LATEST_PAGE = `${REPO}/releases/latest`;

const assetNames = (version: string): Record<AssetKey, string> => ({
	universal: `namecada-${version}-universal.apk`,
	arm64: `namecada-${version}-arm64-v8a.apk`,
	linux: `namecada-${version}-linux-x86_64.AppImage`,
	macos: `namecada-${version}-macos-universal.dmg`,
	windows: `namecada-${version}-windows-x86_64-setup.exe`,
	sums: 'SHA256SUMS'
});

function fromManifest(manifest: ReleaseManifest, sourceUrl: string): Release | null {
	const version = typeof manifest.version === 'string' ? manifest.version.trim() : '';
	if (!version) return null;
	const page =
		typeof manifest.page === 'string' && manifest.page.trim() ? manifest.page.trim() : sourceUrl;
	const assets = manifest.assets ?? {};
	const present: Record<string, boolean> = {};
	const url = (key: AssetKey): string => {
		const value = assets[key];
		present[key] = typeof value === 'string' && value.trim().length > 0;
		return present[key] ? value!.trim() : page;
	};
	return {
		version,
		page,
		universal: url('universal'),
		arm64: url('arm64'),
		linux: url('linux'),
		macos: url('macos'),
		windows: url('windows'),
		sums: url('sums'),
		present
	};
}

async function releaseFromManifest(sourceUrl: string): Promise<Release | null> {
	try {
		const res = await fetch(sourceUrl, {
			headers: { 'user-agent': 'namecada-site' },
			signal: AbortSignal.timeout(5000)
		});
		if (!res.ok) return null;
		return fromManifest((await res.json()) as ReleaseManifest, sourceUrl);
	} catch {
		return null;
	}
}

// releaseAssets reads the asset list GitHub renders for a tag without using
// the rate-limited API. It returns name -> download URL for the files present.
async function releaseAssets(version: string): Promise<Map<string, string>> {
	try {
		const res = await fetch(`${REPO}/releases/expanded_assets/v${version}`, {
			headers: { 'user-agent': 'namecada-site' },
			signal: AbortSignal.timeout(5000)
		});
		if (!res.ok) return new Map();
		const html = await res.text();
		const assets = new Map<string, string>();
		const pattern = /href="([^"]+\/releases\/download\/[^"]+\/([^"/]+))"/g;
		for (const match of html.matchAll(pattern)) {
			assets.set(match[2], new URL(match[1], REPO).href);
		}
		return assets;
	} catch {
		return new Map();
	}
}

// resolveRelease follows `releases/latest` to the tag (no API call, so no rate
// limit), then lists the files actually attached to it: the Android APKs, the
// desktop installers when that workflow has run, and the checksum file.
export async function resolveRelease(): Promise<Release | null> {
	const manifestUrl = process.env.RELEASE_MANIFEST_URL?.trim();
	if (manifestUrl) return releaseFromManifest(manifestUrl);

	try {
		const res = await fetch(LATEST_PAGE, {
			redirect: 'follow',
			headers: { 'user-agent': 'namecada-site' },
			signal: AbortSignal.timeout(5000)
		});
		const version = res.url.match(/\/releases\/tag\/v([^/]+)$/)?.[1];
		if (!version) return null;

		const assets = await releaseAssets(version);
		const base = `${REPO}/releases/download/v${version}`;
		const names = assetNames(version);
		const present: Record<string, boolean> = {};
		const url = (key: AssetKey) => {
			present[key] = assets.has(names[key]);
			return assets.get(names[key]) ?? `${base}/${names[key]}`;
		};
		return {
			version,
			page: res.url,
			universal: url('universal'),
			arm64: url('arm64'),
			linux: url('linux'),
			macos: url('macos'),
			windows: url('windows'),
			sums: url('sums'),
			present
		};
	} catch {
		return null;
	}
}

export const RELEASE_PAGE = LATEST_PAGE;
