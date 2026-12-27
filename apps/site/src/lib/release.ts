// The site links stable release asset aliases under `releases/latest/download`,
// so it makes no release lookup at build time and needs no rebuild when a tag
// is published. `RELEASE_MANIFEST_URL` can override the URLs for another host.

import { REPO } from './constants';
import type { Release } from './types';

type AssetKey = 'universal' | 'arm64' | 'linux' | 'macos' | 'windows' | 'sums';

interface ReleaseManifest {
	version: string;
	page?: string;
	assets?: Partial<Record<AssetKey, string>>;
}

const LATEST_PAGE = `${REPO}/releases/latest`;
const DOWNLOAD_BASE = `${REPO}/releases/latest/download`;

const ASSET_ALIASES: Record<AssetKey, string> = {
	universal: 'namecada-universal.apk',
	arm64: 'namecada-arm64-v8a.apk',
	linux: 'namecada-linux-x86_64.AppImage',
	macos: 'namecada-macos-universal.dmg',
	windows: 'namecada-windows-x86_64-setup.exe',
	sums: 'SHA256SUMS'
};

// Linux is live since v0.9.2; flip macOS and Windows once their published
// builds are verified.
function stableRelease(): Release {
	const url = (key: AssetKey) => `${DOWNLOAD_BASE}/${ASSET_ALIASES[key]}`;
	return {
		version: null,
		page: LATEST_PAGE,
		universal: url('universal'),
		arm64: url('arm64'),
		linux: url('linux'),
		macos: url('macos'),
		windows: url('windows'),
		sums: url('sums'),
		present: {
			universal: true,
			arm64: true,
			linux: true,
			macos: false,
			windows: false,
			sums: true
		}
	};
}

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

export async function resolveRelease(): Promise<Release | null> {
	const manifestUrl = process.env.RELEASE_MANIFEST_URL?.trim();
	if (manifestUrl) return releaseFromManifest(manifestUrl);
	return stableRelease();
}

export const RELEASE_PAGE = LATEST_PAGE;
