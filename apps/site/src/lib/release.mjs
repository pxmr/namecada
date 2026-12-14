// The latest release is resolved at build time, not in the browser: the site
// stays static, makes no third-party request for a visitor, and keeps a strict
// CSP. A failed lookup falls back to the release page, which always exists.

const REPO = 'https://github.com/pxmr/namecada';
const LATEST_PAGE = `${REPO}/releases/latest`;

// releaseAssets reads the asset list GitHub renders for a tag without using
// the rate-limited API. It returns name -> download URL for the files present.
async function releaseAssets(version) {
	try {
		const res = await fetch(`${REPO}/releases/expanded_assets/v${version}`, {
			headers: { 'user-agent': 'namecada-site' },
			signal: AbortSignal.timeout(5000)
		});
		if (!res.ok) return new Map();
		const html = await res.text();
		const assets = new Map();
		const pattern = /href="(\/pxmr\/namecada\/releases\/download\/[^"]+\/([^"/]+))"/g;
		for (const match of html.matchAll(pattern)) {
			assets.set(match[2], `https://github.com${match[1]}`);
		}
		return assets;
	} catch {
		return new Map();
	}
}

// resolveRelease follows `releases/latest` to the tag (no API call, so no rate
// limit), then lists the files actually attached to it: the Android APKs, the
// desktop installers when that workflow has run, and the checksum file.
export async function resolveRelease() {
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
		const names = {
			universal: `namecada-${version}-universal.apk`,
			arm64: `namecada-${version}-arm64-v8a.apk`,
			linux: `namecada-${version}-linux-x86_64.AppImage`,
			macos: `namecada-${version}-macos-universal.dmg`,
			windows: `namecada-${version}-windows-x86_64-setup.exe`,
			sums: 'SHA256SUMS'
		};
		const present = {};
		const url = (key) => {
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
