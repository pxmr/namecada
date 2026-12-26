// Packages the built Chrome and Firefox extension directories as ZIP files.
// The archive writer is local so packaging needs no external zip binary.

import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { crc32, deflateRawSync } from 'node:zlib';

const here = path.dirname(fileURLToPath(import.meta.url));
const app = path.resolve(here, '..');

function files(dir: string, prefix = ''): { name: string; path: string }[] {
	return readdirSync(dir, { withFileTypes: true })
		.sort((a, b) => a.name.localeCompare(b.name))
		.flatMap((entry) => {
			const name = prefix ? `${prefix}/${entry.name}` : entry.name;
			const full = path.join(dir, entry.name);
			return entry.isDirectory() ? files(full, name) : [{ name, path: full }];
		});
}

function zipDirectory(dir: string, archive: string): void {
	const entries = files(dir).map(({ name, path: full }) => {
		const data = readFileSync(full);
		const compressed = deflateRawSync(data, { level: 9 });
		return {
			name: Buffer.from(name, 'utf8'),
			data: compressed,
			crc: crc32(data) >>> 0,
			size: data.length
		};
	});

	const localParts: Buffer[] = [];
	const centralParts: Buffer[] = [];
	let offset = 0;

	for (const entry of entries) {
		const nameLength = entry.name.length;
		const local = Buffer.alloc(30);
		local.writeUInt32LE(0x04034b50, 0);
		local.writeUInt16LE(20, 4);
		local.writeUInt16LE(0, 6);
		local.writeUInt16LE(8, 8);
		local.writeUInt16LE(0, 10);
		local.writeUInt16LE(0x0021, 12);
		local.writeUInt32LE(entry.crc, 14);
		local.writeUInt32LE(entry.data.length, 18);
		local.writeUInt32LE(entry.size, 22);
		local.writeUInt16LE(nameLength, 26);
		local.writeUInt16LE(0, 28);
		localParts.push(local, entry.name, entry.data);

		const central = Buffer.alloc(46);
		central.writeUInt32LE(0x02014b50, 0);
		central.writeUInt16LE(20, 4);
		central.writeUInt16LE(20, 6);
		central.writeUInt16LE(0, 8);
		central.writeUInt16LE(8, 10);
		central.writeUInt16LE(0, 12);
		central.writeUInt16LE(0x0021, 14);
		central.writeUInt32LE(entry.crc, 16);
		central.writeUInt32LE(entry.data.length, 20);
		central.writeUInt32LE(entry.size, 24);
		central.writeUInt16LE(nameLength, 28);
		central.writeUInt16LE(0, 30);
		central.writeUInt16LE(0, 32);
		central.writeUInt16LE(0, 34);
		central.writeUInt16LE(0, 36);
		central.writeUInt32LE(0, 38);
		central.writeUInt32LE(offset, 42);
		centralParts.push(central, entry.name);

		offset += local.length + nameLength + entry.data.length;
	}

	const centralSize = centralParts.reduce((sum, part) => sum + part.length, 0);
	const end = Buffer.alloc(22);
	end.writeUInt32LE(0x06054b50, 0);
	end.writeUInt16LE(0, 4);
	end.writeUInt16LE(0, 6);
	end.writeUInt16LE(entries.length, 8);
	end.writeUInt16LE(entries.length, 10);
	end.writeUInt32LE(centralSize, 12);
	end.writeUInt32LE(offset, 16);
	end.writeUInt16LE(0, 20);

	writeFileSync(archive, Buffer.concat([...localParts, ...centralParts, end]));
}

function packageTarget(target: 'chrome' | 'firefox'): void {
	const dir = path.join(app, target === 'firefox' ? 'dist-firefox' : 'dist');
	const manifestPath = path.join(dir, 'manifest.json');
	if (!existsSync(manifestPath)) {
		throw new Error(`extension: missing ${path.relative(app, manifestPath)}; build first`);
	}
	const manifest = JSON.parse(readFileSync(manifestPath, 'utf8')) as { version: string };
	const name =
		target === 'firefox'
			? `namecada-firefox-${manifest.version}.zip`
			: `namecada-extension-${manifest.version}.zip`;
	const archive = path.join(app, name);
	zipDirectory(dir, archive);
	console.log(`extension: wrote ${path.relative(process.cwd(), archive)}`);
}

packageTarget('chrome');
packageTarget('firefox');
