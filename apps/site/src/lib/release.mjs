// The latest release is resolved at build time, not in the browser: the site
// stays static, makes no third-party request for a visitor, and keeps a strict
// CSP. A failed lookup falls back to the release page, which always exists.

const REPO = 'https://github.com/pxmr/namecada';
const LATEST_PAGE = `${REPO}/releases/latest`;

// resolveRelease follows `releases/latest` to the tag (no API call, so no rate
// limit), then builds the asset URLs named by the release workflow:
// namecada-<version>-<abi>.apk.
export async function resolveRelease() {
	try {
		const res = await fetch(LATEST_PAGE, {
			redirect: 'follow',
			headers: { 'user-agent': 'namecada-site' },
			signal: AbortSignal.timeout(5000)
		});
		const version = res.url.match(/\/releases\/tag\/v([^/]+)$/)?.[1];
		if (!version) return null;

		const base = `${REPO}/releases/download/v${version}`;
		return {
			version,
			page: res.url,
			universal: `${base}/namecada-${version}-universal.apk`,
			arm64: `${base}/namecada-${version}-arm64-v8a.apk`
		};
	} catch {
		return null;
	}
}

export const RELEASE_PAGE = LATEST_PAGE;
