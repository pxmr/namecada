// Builds the virtual UX panel: docs/ux/panel.csv, panel.json, audience.md and
// panel-summary.md. Deterministic (fixed seed), so a rerun reproduces the same
// 500 profiles and the same audience table.
//
// Run: node docs/ux/generate-panel.mjs

import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const SEED = 0x6e616d65;

// ---------------------------------------------------------------------------
// Randomness

function mulberry32(a) {
	return () => {
		a |= 0;
		a = (a + 0x6d2b79f5) | 0;
		let t = Math.imul(a ^ (a >>> 15), 1 | a);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

const rnd = mulberry32(SEED);
const pick = (list) => list[Math.floor(rnd() * list.length)];
const int = (min, max) => min + Math.floor(rnd() * (max - min + 1));

function weighted(pairs) {
	const total = pairs.reduce((sum, [, w]) => sum + w, 0);
	let roll = rnd() * total;
	for (const [value, w] of pairs) {
		roll -= w;
		if (roll <= 0) return value;
	}
	return pairs[pairs.length - 1][0];
}

// ---------------------------------------------------------------------------
// Name pools

const POOLS = {
	anglo: {
		f: ['Olivia', 'Amelia', 'Chloe', 'Ava', 'Grace', 'Maya', 'Naomi', 'Erin', 'Sophie', 'Isla'],
		m: ['Oliver', 'Liam', 'Ethan', 'Noah', 'Jack', 'Owen', 'Marcus', 'Callum', 'Reece', 'Tyler'],
		l: ['Smith', 'Taylor', 'Clarke', 'Hughes', 'Brown', 'Campbell', 'Walsh', 'Murphy', 'Roberts', 'Wright']
	},
	americas: {
		f: ['Ava', 'Mia', 'Zoe', 'Harper', 'Leah', 'Priya', 'Aaliyah', 'Camila', 'Naomi', 'Sofia'],
		m: ['Liam', 'Noah', 'Ethan', 'Mason', 'Diego', 'Andre', 'Malik', 'Owen', 'Hiro', 'Eli'],
		l: ['Johnson', 'Williams', 'Garcia', 'Nguyen', 'Patel', 'Okafor', 'Kim', 'Rivera', 'Brooks', 'Chen']
	},
	german: {
		f: ['Anna', 'Lena', 'Sophie', 'Marie', 'Julia', 'Leonie', 'Hannah', 'Emilia'],
		m: ['Lukas', 'Felix', 'Jonas', 'Maximilian', 'David', 'Paul', 'Leon', 'Tobias'],
		l: ['Müller', 'Schmidt', 'Weber', 'Fischer', 'Wagner', 'Becker', 'Hoffmann', 'Koch']
	},
	french: {
		f: ['Camille', 'Léa', 'Manon', 'Chloé', 'Inès', 'Jade', 'Lou', 'Élodie'],
		m: ['Hugo', 'Louis', 'Théo', 'Antoine', 'Julien', 'Nathan', 'Lucas', 'Paul'],
		l: ['Martin', 'Bernard', 'Dubois', 'Moreau', 'Laurent', 'Simon', 'Michel', 'Leroy']
	},
	dutch: {
		f: ['Sanne', 'Eva', 'Noor', 'Lotte', 'Femke', 'Julia', 'Anouk', 'Isa'],
		m: ['Daan', 'Sem', 'Bram', 'Thijs', 'Lucas', 'Finn', 'Milan', 'Ruben'],
		l: ['de Jong', 'Jansen', 'Bakker', 'Visser', 'Smit', 'Meijer', 'de Boer', 'Mulder']
	},
	iberian: {
		f: ['Lucía', 'Marta', 'Carmen', 'Alba', 'Paula', 'Elena', 'Irene', 'Sara'],
		m: ['Javier', 'Diego', 'Álvaro', 'Pablo', 'Sergio', 'Adrián', 'Iván', 'Miguel'],
		l: ['García', 'Fernández', 'López', 'Martínez', 'Sánchez', 'Pérez', 'Gómez', 'Ruiz']
	},
	italian: {
		f: ['Giulia', 'Chiara', 'Sara', 'Martina', 'Elena', 'Francesca', 'Alice', 'Beatrice'],
		m: ['Marco', 'Luca', 'Matteo', 'Alessandro', 'Davide', 'Simone', 'Andrea', 'Stefano'],
		l: ['Rossi', 'Russo', 'Ferrari', 'Esposito', 'Bianchi', 'Romano', 'Colombo', 'Ricci']
	},
	nordic: {
		f: ['Astrid', 'Ingrid', 'Freja', 'Elin', 'Maja', 'Sigrid', 'Saga', 'Hanna'],
		m: ['Erik', 'Magnus', 'Oskar', 'Emil', 'Viktor', 'Axel', 'Nils', 'Anton'],
		l: ['Andersson', 'Johansson', 'Nielsen', 'Hansen', 'Virtanen', 'Larsen', 'Berg', 'Lindqvist']
	},
	slavic: {
		f: ['Katarzyna', 'Zuzana', 'Ioana', 'Olena', 'Marta', 'Natalia', 'Petra', 'Iryna'],
		m: ['Piotr', 'Jakub', 'Andrei', 'Dmytro', 'Tomasz', 'Marek', 'Ivan', 'Oleksandr'],
		l: ['Kowalski', 'Novák', 'Popescu', 'Bondarenko', 'Nowak', 'Horváth', 'Ivanov', 'Kaczmarek']
	},
	turkish: {
		f: ['Elif', 'Zeynep', 'Selin', 'Ayşe', 'Defne', 'Ece', 'Merve', 'Buse'],
		m: ['Emre', 'Mert', 'Burak', 'Can', 'Kerem', 'Onur', 'Deniz', 'Efe'],
		l: ['Yılmaz', 'Kaya', 'Demir', 'Şahin', 'Çelik', 'Yıldız', 'Aydın', 'Arslan']
	},
	arab: {
		f: ['Fatima', 'Layla', 'Nour', 'Salma', 'Yasmin', 'Hiba', 'Amal', 'Rania'],
		m: ['Ahmed', 'Youssef', 'Karim', 'Omar', 'Mehdi', 'Tarek', 'Bilal', 'Hassan'],
		l: ['Hassan', 'Ali', 'Ben Salah', 'El Amrani', 'Haddad', 'Mansour', 'Bouaziz', 'Khoury']
	},
	hebrew: {
		f: ['Noa', 'Tamar', 'Yael', 'Shira', 'Maya', 'Lior', 'Roni', 'Adi'],
		m: ['Itai', 'Eitan', 'Yonatan', 'Gil', 'Noam', 'Ariel', 'Omer', 'Daniel'],
		l: ['Cohen', 'Levi', 'Mizrahi', 'Peretz', 'Azulay', 'Shapira', 'Ben David', 'Golan']
	},
	westafrican: {
		f: ['Adaeze', 'Ama', 'Fatou', 'Zainab', 'Chiamaka', 'Ngozi', 'Aminata', 'Abena'],
		m: ['Chidi', 'Kwame', 'Mamadou', 'Tunde', 'Emeka', 'Kofi', 'Ibrahim', 'Sekou'],
		l: ['Okafor', 'Mensah', 'Diallo', 'Adeyemi', 'Nwosu', 'Owusu', 'Traoré', 'Bello']
	},
	eastafrican: {
		f: ['Wanjiru', 'Amina', 'Nia', 'Zawadi', 'Achieng', 'Rehema', 'Neema', 'Halima'],
		m: ['Juma', 'Baraka', 'Tesfaye', 'Sospeter', 'Kendi', 'Musa', 'Joseph', 'Dawit'],
		l: ['Otieno', 'Mutua', 'Njoroge', 'Mwangi', 'Bekele', 'Okello', 'Kipchoge', 'Abdalla']
	},
	southernafrican: {
		f: ['Thandiwe', 'Lerato', 'Nomsa', 'Zanele', 'Palesa', 'Naledi', 'Ayanda', 'Buhle'],
		m: ['Sipho', 'Thabo', 'Lwazi', 'Kagiso', 'Mandla', 'Tebogo', 'Siyabonga', 'Bongani'],
		l: ['Dlamini', 'Nkosi', 'Mokoena', 'van Wyk', 'Ndlovu', 'Mthembu', 'Khumalo', 'Botha']
	},
	indian: {
		f: ['Ananya', 'Priya', 'Kavya', 'Meera', 'Ishita', 'Sneha', 'Riya', 'Divya'],
		m: ['Arjun', 'Rohan', 'Vikram', 'Aditya', 'Karthik', 'Rahul', 'Siddharth', 'Nikhil'],
		l: ['Sharma', 'Patel', 'Reddy', 'Iyer', 'Singh', 'Das', 'Nair', 'Bhatt']
	},
	pakistani: {
		f: ['Ayesha', 'Hira', 'Sana', 'Mahnoor', 'Iqra', 'Zara', 'Rabia', 'Aiman'],
		m: ['Bilal', 'Hamza', 'Usman', 'Faisal', 'Saad', 'Adeel', 'Tariq', 'Sameer'],
		l: ['Khan', 'Malik', 'Sheikh', 'Qureshi', 'Rahman', 'Chaudhry', 'Ansari', 'Butt']
	},
	srilankan: {
		f: ['Dilini', 'Nadeesha', 'Tharushi', 'Anjali', 'Ishara', 'Sachini', 'Pooja', 'Roshni'],
		m: ['Kasun', 'Dinesh', 'Nuwan', 'Sandeep', 'Chamara', 'Thilina', 'Rajan', 'Bimal'],
		l: ['Perera', 'Fernando', 'Silva', 'Jayasinghe', 'Thapa', 'Gurung', 'Wickramasinghe', 'Ranaweera']
	},
	indonesian: {
		f: ['Ayu', 'Siti', 'Dewi', 'Putri', 'Rina', 'Intan', 'Nadia', 'Fitri'],
		m: ['Budi', 'Rizky', 'Andi', 'Dimas', 'Bayu', 'Fajar', 'Hendra', 'Agus'],
		l: ['Wijaya', 'Santoso', 'Pratama', 'Hidayat', 'Siregar', 'Nugroho', 'Kusuma', 'Halim']
	},
	filipino: {
		f: ['Maria', 'Jasmine', 'Angelica', 'Kristine', 'Bea', 'Camille', 'Trisha', 'Liza'],
		m: ['Jose', 'Mark', 'Angelo', 'Paolo', 'Miguel', 'Carlo', 'Rafael', 'Jomar'],
		l: ['Santos', 'Reyes', 'Cruz', 'Bautista', 'Aquino', 'Villanueva', 'Mendoza', 'Dela Cruz']
	},
	vietnamese: {
		f: ['Linh', 'Mai', 'Thảo', 'Ngọc', 'Hương', 'Trang', 'Vy', 'Hân'],
		m: ['Minh', 'Hùng', 'Tuấn', 'Quang', 'Duy', 'Nam', 'Long', 'Bảo'],
		l: ['Nguyễn', 'Trần', 'Lê', 'Phạm', 'Võ', 'Đặng', 'Bùi', 'Hoàng']
	},
	thai: {
		f: ['Ploy', 'Nok', 'Mint', 'Fern', 'Namfon', 'Kanya', 'Pim', 'Aom'],
		m: ['Anan', 'Kittipong', 'Somchai', 'Niran', 'Chai', 'Nattapong', 'Prasert', 'Tanawat'],
		l: ['Srisuwan', 'Chaiyaporn', 'Rojana', 'Wattana', 'Phongsri', 'Kittisak', 'Boonmee', 'Saelim']
	},
	japanese: {
		f: ['Yui', 'Aoi', 'Hina', 'Mei', 'Rin', 'Sakura', 'Haruka', 'Mio'],
		m: ['Haruto', 'Ren', 'Sota', 'Yuto', 'Riku', 'Kaito', 'Daiki', 'Sho'],
		l: ['Sato', 'Suzuki', 'Takahashi', 'Tanaka', 'Watanabe', 'Ito', 'Yamamoto', 'Nakamura']
	},
	korean: {
		f: ['Ji-woo', 'Seo-yeon', 'Ha-eun', 'Min-ji', 'Soo-jin', 'Ye-rin', 'Da-eun', 'Hye-jin'],
		m: ['Min-jun', 'Ji-ho', 'Seo-jun', 'Hyun-woo', 'Do-yun', 'Jun-ho', 'Tae-yang', 'Si-woo'],
		l: ['Kim', 'Lee', 'Park', 'Choi', 'Jung', 'Kang', 'Cho', 'Yoon']
	},
	chinese: {
		f: ['Mei', 'Xin', 'Yuxi', 'Jia', 'Ling', 'Xiaoyu', 'Yan', 'Qing'],
		m: ['Wei', 'Hao', 'Jun', 'Ming', 'Tao', 'Zhiwei', 'Chen', 'Lei'],
		l: ['Wang', 'Li', 'Zhang', 'Chen', 'Liu', 'Yang', 'Huang', 'Zhao']
	},
	brazilian: {
		f: ['Ana', 'Camila', 'Beatriz', 'Larissa', 'Juliana', 'Mariana', 'Leticia', 'Bruna'],
		m: ['Gabriel', 'Lucas', 'Rafael', 'Thiago', 'Bruno', 'Felipe', 'Gustavo', 'Pedro'],
		l: ['Silva', 'Santos', 'Oliveira', 'Souza', 'Lima', 'Pereira', 'Costa', 'Almeida']
	},
	latam: {
		f: ['Valentina', 'Camila', 'Sofía', 'Ximena', 'Daniela', 'Mariana', 'Paula', 'Renata'],
		m: ['Santiago', 'Mateo', 'Diego', 'Joaquín', 'Sebastián', 'Andrés', 'Emiliano', 'Tomás'],
		l: ['González', 'Rodríguez', 'Gómez', 'Torres', 'Ramírez', 'Flores', 'Vargas', 'Castro']
	}
};

const COUNTRIES = [
	['United States', 'americas', 13, 'English'],
	['Canada', 'americas', 3, 'English'],
	['United Kingdom', 'anglo', 4, 'English'],
	['Ireland', 'anglo', 1, 'English'],
	['Germany', 'german', 4, 'German'],
	['France', 'french', 3, 'French'],
	['Netherlands', 'dutch', 1.5, 'Dutch'],
	['Belgium', 'french', 1, 'French'],
	['Switzerland', 'german', 1, 'German'],
	['Austria', 'german', 0.5, 'German'],
	['Spain', 'iberian', 2, 'Spanish'],
	['Italy', 'italian', 2, 'Italian'],
	['Portugal', 'iberian', 1, 'Portuguese'],
	['Sweden', 'nordic', 1, 'Swedish'],
	['Norway', 'nordic', 0.5, 'Norwegian'],
	['Denmark', 'nordic', 0.5, 'Danish'],
	['Finland', 'nordic', 0.5, 'Finnish'],
	['Poland', 'slavic', 2, 'Polish'],
	['Czechia', 'slavic', 1, 'Czech'],
	['Romania', 'slavic', 1, 'Romanian'],
	['Hungary', 'slavic', 0.5, 'Hungarian'],
	['Ukraine', 'slavic', 1.5, 'Ukrainian'],
	['Russia', 'slavic', 1.5, 'Russian'],
	['Turkey', 'turkish', 3, 'Turkish'],
	['Egypt', 'arab', 1.5, 'Arabic'],
	['Morocco', 'arab', 1, 'Arabic'],
	['Algeria', 'arab', 1, 'Arabic'],
	['Tunisia', 'arab', 0.5, 'Arabic'],
	['Saudi Arabia', 'arab', 1, 'Arabic'],
	['United Arab Emirates', 'arab', 1, 'Arabic'],
	['Israel', 'hebrew', 0.5, 'Hebrew'],
	['Nigeria', 'westafrican', 2.5, 'English'],
	['Kenya', 'eastafrican', 1.5, 'Swahili'],
	['Ghana', 'westafrican', 1, 'English'],
	['South Africa', 'southernafrican', 1.5, 'English'],
	['Ethiopia', 'eastafrican', 0.5, 'Amharic'],
	['Tanzania', 'eastafrican', 0.5, 'Swahili'],
	['Uganda', 'eastafrican', 0.5, 'English'],
	['Senegal', 'westafrican', 0.5, 'French'],
	['Cameroon', 'westafrican', 0.5, 'French'],
	['Zimbabwe', 'southernafrican', 0.5, 'English'],
	['India', 'indian', 10, 'English'],
	['Pakistan', 'pakistani', 2.5, 'Urdu'],
	['Bangladesh', 'pakistani', 1.5, 'Bengali'],
	['Sri Lanka', 'srilankan', 0.5, 'Sinhala'],
	['Nepal', 'srilankan', 0.5, 'Nepali'],
	['Indonesia', 'indonesian', 3, 'Indonesian'],
	['Philippines', 'filipino', 2, 'Filipino'],
	['Vietnam', 'vietnamese', 1.5, 'Vietnamese'],
	['Thailand', 'thai', 1, 'Thai'],
	['Malaysia', 'indonesian', 0.5, 'Malay'],
	['Singapore', 'chinese', 0.5, 'English'],
	['Japan', 'japanese', 1.5, 'Japanese'],
	['South Korea', 'korean', 1.5, 'Korean'],
	['China', 'chinese', 1, 'Mandarin'],
	['Taiwan', 'chinese', 0.5, 'Mandarin'],
	['Hong Kong', 'chinese', 0.5, 'Cantonese'],
	['Brazil', 'brazilian', 3, 'Portuguese'],
	['Mexico', 'latam', 2, 'Spanish'],
	['Argentina', 'latam', 1, 'Spanish'],
	['Colombia', 'latam', 1, 'Spanish'],
	['Chile', 'latam', 0.5, 'Spanish'],
	['Peru', 'latam', 0.5, 'Spanish'],
	['Australia', 'anglo', 2, 'English'],
	['New Zealand', 'anglo', 1, 'English']
];

// ---------------------------------------------------------------------------
// Audience segments. weight is relative, not a percentage; the table normalises.

const SEGMENTS = [
	['Dev / technical builder', 'Indie hacker / solo micro-SaaS founder', 58, 'a micro-SaaS product', 'Solo founder'],
	['Dev / technical builder', 'Open-source maintainer / package author', 45, 'a library or CLI', 'Open-source maintainer'],
	['Dev / technical builder', 'Freelance developer / contractor', 30, 'a client project or personal site', 'Freelance developer'],
	['Dev / technical builder', 'Mobile app developer', 22, 'an app and its store listing', 'Mobile developer'],
	['Dev / technical builder', 'Web developer / small dev shop', 20, 'a client brand and its site', 'Web developer'],
	['Dev / technical builder', 'Homelabber / self-hoster', 14, 'a self-hosted service', 'Systems tinkerer'],
	['Dev / technical builder', 'Browser-extension / dev-tool author', 13, 'a developer tool', 'Tool author'],
	['Dev / technical builder', 'Indie game developer', 10, 'a game or studio', 'Game developer'],
	['Dev / technical builder', 'Data / AI practitioner', 10, 'a model, dataset or demo', 'Data scientist'],
	['Founder / business owner', 'Early-stage startup founder', 38, 'a company and its product', 'Startup founder'],
	['Founder / business owner', 'Local service business owner', 38, 'a local business', 'Small business owner'],
	['Founder / business owner', 'Ecommerce / Shopify seller', 28, 'an online store', 'Store owner'],
	['Founder / business owner', 'Print-on-demand / dropship seller', 18, 'a store and its socials', 'Ecommerce seller'],
	['Founder / business owner', 'Coach / consultant', 18, 'a practice or personal brand', 'Coach'],
	['Founder / business owner', 'Creative or marketing agency', 15, 'the agency brand', 'Agency owner'],
	['Founder / business owner', 'Restaurant / café / dark kitchen', 16, 'a venue', 'Hospitality owner'],
	['Founder / business owner', 'Tradesperson (plumber, electrician…)', 18, 'a trade business', 'Tradesperson'],
	['Founder / business owner', 'Health practitioner / clinic', 13, 'a practice', 'Practitioner'],
	['Founder / business owner', 'Law or accounting practice', 9, 'a firm', 'Solicitor / accountant'],
	['Founder / business owner', 'Realtor / property agent', 8, 'a property business', 'Realtor'],
	['Founder / business owner', 'Fitness / wellness business', 10, 'a studio or brand', 'Studio owner'],
	['Founder / business owner', 'Beauty / skincare brand', 9, 'a product line', 'Brand founder'],
	['Founder / business owner', 'Fashion / jewellery / craft brand', 10, 'a label', 'Maker / designer'],
	['Founder / business owner', 'Nonprofit / association', 9, 'an organisation', 'Nonprofit lead'],
	['Creator / personal brand', 'YouTuber / TikTok creator', 40, 'a channel and its handles', 'Content creator'],
	['Creator / personal brand', 'Twitch / Kick streamer', 26, 'a streaming identity', 'Streamer'],
	['Creator / personal brand', 'VTuber', 5, 'a virtual persona', 'VTuber'],
	['Creator / personal brand', 'Podcaster', 18, 'a show', 'Podcaster'],
	['Creator / personal brand', 'Newsletter writer / blogger', 22, 'a publication', 'Writer'],
	['Creator / personal brand', 'Musician / band / DJ / producer', 22, 'an act', 'Musician'],
	['Creator / personal brand', 'Photographer / videographer', 13, 'a portfolio', 'Photographer'],
	['Creator / personal brand', 'Visual artist / illustrator / 3D artist', 13, 'a portfolio', 'Artist'],
	['Creator / personal brand', 'Author / self-publisher / pen name', 13, 'a book or pen name', 'Author'],
	['Creator / personal brand', 'Adult content creator', 6, 'a creator identity', 'Creator'],
	['Creator / personal brand', 'Course creator / online educator', 13, 'a course brand', 'Educator'],
	['Creator / personal brand', 'Lifestyle / fitness / travel influencer', 9, 'a personal brand', 'Influencer'],
	['Social handle / community', 'Gamer choosing a gamertag', 38, 'a gamertag', 'Gamer'],
	['Social handle / community', 'OG username / handle trader', 14, 'a handle portfolio', 'Handle trader'],
	['Social handle / community', 'Social media manager', 14, 'a client account', 'Social media manager'],
	['Social handle / community', 'Fediverse / Bluesky newcomer', 9, 'a federated handle', 'Community member'],
	['Social handle / community', 'Discord / Telegram community owner', 13, 'a community server', 'Community owner'],
	['Social handle / community', 'Forum / wiki admin', 5, 'a community site', 'Forum admin'],
	['Social handle / community', 'Esports team / clan', 5, 'a team', 'Team manager'],
	['Social handle / community', 'Minecraft / Roblox server owner', 9, 'a game server', 'Server owner'],
	['Social handle / community', 'Modding / fandom community', 3, 'a fan project', 'Modder'],
	['Social handle / community', 'Teen choosing a first handle', 5, 'a first username', 'Teenager'],
	['Social handle / community', 'Privacy-conscious pseudonymous user', 5, 'a pseudonym', 'Privacy-minded user'],
	['Domain / TLD only', 'Domain investor / flipper', 20, 'a domain portfolio', 'Domain investor'],
	['Domain / TLD only', 'Defensive registrant / TLD shopper', 10, 'a brand name', 'Brand owner / founder'],
	['Naming / domain professional', 'Brand naming agency / consultant', 6, 'a client brand', 'Naming consultant'],
	['Naming / domain professional', 'Trademark attorney / brand protection', 14, 'a client mark', 'Brand protection'],
	['Naming / domain professional', 'SEO consultant', 10, 'a client site', 'SEO consultant'],
	['Naming / domain professional', 'In-house brand / marketing manager', 9, 'a product line', 'Brand manager'],
	['Naming / domain professional', 'Product manager naming features', 6, 'a product or feature', 'Product manager'],
	['Naming / domain professional', 'Startup studio / venture builder', 5, 'a new venture', 'Studio partner'],
	['Verification / security', 'OSINT investigator / journalist', 14, 'an investigation', 'Investigator'],
	['Verification / security', 'Security researcher / pentester / bug bounty', 15, 'a target footprint', 'Security researcher'],
	['Verification / security', 'Trust & safety / fraud analyst', 6, 'an abuse case', 'Trust and safety analyst'],
	['Verification / security', 'Recruiter verifying candidates', 5, 'a candidate profile', 'Recruiter'],
	['Education / community / other', 'Student (project / portfolio)', 18, 'a school project or portfolio', 'Student'],
	['Education / community / other', 'Academic / researcher (lab, dataset)', 9, 'a lab, dataset or tool', 'Researcher'],
	['Education / community / other', 'Teacher / educator', 5, 'a class or resource', 'Teacher'],
	['Education / community / other', 'Event / conference / meetup organizer', 6, 'an event', 'Organizer'],
	['Education / community / other', 'Community organizer / activist', 6, 'a campaign or group', 'Organizer'],
	['Education / community / other', 'Sports club / amateur team', 5, 'a club', 'Club secretary'],
	['Education / community / other', 'Pet business / breeder / vet', 5, 'a practice or kennel', 'Pet business owner'],
	['Education / community / other', 'Wedding / event planner', 3, 'a planning business', 'Planner'],
	['Education / community / other', 'Translator / localizer', 3, 'a freelance practice', 'Translator'],
	['Education / community / other', 'Job seeker building a portfolio', 10, 'a personal site', 'Job seeker'],
	['Education / community / other', 'Career changer', 6, 'a new personal brand', 'Career changer'],
	['Education / community / other', 'Religious organisation', 3, 'a congregation or ministry', 'Faith leader'],
	['Education / community / other', 'Political campaign / candidate', 3, 'a campaign', 'Campaign staffer'],
	['Education / community / other', 'Crypto / web3 founder', 6, 'a protocol or token', 'Web3 founder'],
	['Education / community / other', 'NFT / digital artist', 3, 'a collection', 'Digital artist'],
	['Education / community / other', 'Retiree starting a hobby business', 4, 'a small venture', 'Retiree'],
	['Education / community / other', 'Parent reserving a child’s handles', 3, 'a child’s future name', 'Parent']
];

// ---------------------------------------------------------------------------
// Per-family wording. {naming} is filled from the segment.

const VOICE = {
	'Dev / technical builder': {
		scope: 'project',
		sources: 'domain (.com/.dev/.io), GitHub, npm, PyPI, X',
		tech: [4, 5],
		freq: [
			['1', 20],
			['2', 30],
			['3-5', 30],
			['6-10', 15],
			['10+', 5]
		],
		budget: [
			['Free', 30],
			['One-off under €15', 30],
			['€15-50', 22],
			['€50-150', 12],
			['Over €150', 6]
		],
		trigger: [
			'About to push the first commit and wants the repo, package and domain to agree',
			'The launch post is written; the name still is not checked',
			'Renaming a project before it gains users',
			'Splitting a side project out of the monorepo',
			'Picking a CLI name that is free on npm and as a domain',
			'Saw the same name taken on npm last time and does not want that again',
			'A friend asked for a second opinion on a name'
		],
		job: [
			'Lock a name for {naming} that works as a repo, a package and a domain',
			'Check {naming} across code registries before writing any code',
			'Compare two candidate names for {naming} quickly'
		],
		workaround: [
			'Searches each registry by hand',
			'A shell one-liner over a list of URLs',
			'Asks in a Discord and trusts the replies',
			'Checks the domain and stops there',
			'Keeps a spreadsheet from an old launch'
		],
		pain: [
			'Checking npm, PyPI, GitHub, crates.io and the domain means a dozen tabs',
			'Username checkers ignore package registries',
			'Found a free domain, then the package name was gone',
			'Bot walls and captchas on half the sites',
			'One site says free, another says taken',
			'Does not know which registry actually matters for a name'
		],
		quote: [
			'I keep 15 tabs open and still miss one registry.',
			'The domain was free. The npm package was not.',
			'I just want one page that tells me what is actually taken.',
			'I trust a tool more when I can see which source said what.',
			'I would pay once for this, not a subscription.',
			'If it asks me to sign up, I close it.'
		],
		must: [
			'Registry truth for npm, PyPI, GitHub and crates.io',
			'One pass, under a minute',
			'No account',
			'Shows why a source is unknown'
		],
		discovery: [
			['Hacker News', 20],
			['GitHub README', 18],
			['Reddit', 18],
			['Product Hunt', 12],
			['Word of mouth', 12],
			['YouTube', 8],
			['Google search', 12]
		],
		value: ['Breadth', 'Speed', 'No account', 'Documented rules', 'App on the phone']
	},
	'Founder / business owner': {
		scope: 'business',
		sources: 'domain (.com), Instagram, LinkedIn, X, Facebook',
		tech: [1, 4],
		freq: [
			['1', 55],
			['2', 30],
			['3-5', 13],
			['6-10', 2]
		],
		budget: [
			['Free', 42],
			['One-off under €15', 22],
			['€15-50', 20],
			['€50-150', 11],
			['Over €150', 5]
		],
		trigger: [
			'Registering the company next week',
			'Rebranding after a pivot',
			'Opening a second location',
			'First big client signed, needs to look established',
			'Buying signage and cards, so the name has to be final',
			'A competitor has a confusingly similar name',
			'The designer asked for the final name before the logo'
		],
		job: [
			'Settle on a name for {naming} before printing or registering anything',
			'Check that {naming} is free on the web and the socials',
			'Choose between two names for {naming} without a surprise later'
		],
		workaround: [
			'Asks the web designer',
			'Checks the .com and the Instagram by hand',
			'Googles the name and scrolls',
			'A cousin who knows computers checks',
			'Buys the domain first and hopes'
		],
		pain: [
			'Quotes 400 EUR for a naming exercise',
			'Agency checked the domain but not the handles',
			'Found the name taken on Instagram after printing the logo',
			'Does not know if the domain is premium',
			'Local name collides with a chain abroad'
		],
		quote: [
			'I already printed the flyers once. Not again.',
			'I just need to know it is free before I pay for anything.',
			'The name is the easy part until you find out it is taken.',
			'I do not want an account, I want an answer.',
			'My designer checked the domain but not the Instagram.',
			'If it is free on the phone, I will use it right now.'
		],
		must: [
			'Plain-language verdicts, not jargon',
			'Works on the phone',
			'Cheap or free',
			'One answer it can trust before printing'
		],
		discovery: [
			['Google search', 25],
			['Word of mouth', 20],
			['Instagram', 15],
			['Facebook groups', 12],
			['LinkedIn', 10],
			['TikTok', 8],
			['App store search', 10]
		],
		value: ['Speed', 'Breadth', 'Price', 'Works on phone', 'No account']
	},
	'Creator / personal brand': {
		scope: 'personal brand',
		sources: 'domain (.com), Instagram, TikTok, YouTube, X',
		tech: [1, 4],
		freq: [
			['1', 60],
			['2', 25],
			['3-5', 12],
			['6-10', 3]
		],
		budget: [
			['Free', 55],
			['One-off under €15', 20],
			['€15-50', 15],
			['€50-150', 8],
			['Over €150', 2]
		],
		trigger: [
			'Leaving one platform for a newsletter',
			'Rebranding after a niche change',
			'Starting a second channel',
			'A merch drop needs one brand across the shop and the handles',
			'A manager wants a clean handle before a sponsor deal',
			'Someone else has the handle on the other network'
		],
		job: [
			'Find a name for {naming} that is free on every platform that matters',
			'Check {naming} on the platforms the audience actually uses',
			'Make sure the name for {naming} is not already taken'
		],
		workaround: [
			'Checks app by app on the phone',
			'Asks the audience on a story',
			'Uses an ad-filled checker and verifies by hand',
			'Settles for a variation with extra letters'
		],
		pain: [
			'Handle free on TikTok, taken on YouTube',
			'The name is already used by a bigger account',
			'Ad-heavy username checkers with stale results',
			'Paid handle brokers asking for hundreds',
			'Cannot check while recording'
		],
		quote: [
			'I found the perfect name and three platforms said no.',
			'I check on my phone between takes, so it has to be fast.',
			'The checker said free and then the signup said taken.',
			'Changing the name after 50k followers is not an option.',
			'I am not paying a broker for a handle.',
			'Just show me all the platforms at once.'
		],
		must: [
			'Instagram, TikTok, YouTube and X in one view',
			'Shows what is taken at a glance',
			'No signup',
			'Fast enough to use on a phone'
		],
		discovery: [
			['TikTok', 22],
			['Instagram', 20],
			['YouTube', 20],
			['Word of mouth', 15],
			['Google search', 13],
			['X', 10]
		],
		value: ['Breadth', 'Speed', 'Works on phone', 'No account', 'Price']
	},
	'Social handle / community': {
		scope: 'personal',
		sources: 'X, Discord, Twitch, Steam, GitHub, domain',
		tech: [3, 5],
		freq: [
			['1', 60],
			['2', 25],
			['3-5', 12],
			['6-10', 3]
		],
		budget: [
			['Free', 70],
			['One-off under €15', 15],
			['€15-50', 10],
			['€50-150', 4],
			['Over €150', 1]
		],
		trigger: [
			'Picking a gamertag for a new account',
			'Moving off a platform that is shutting down',
			'Starting a community server',
			'Tired of numbers in the handle',
			'Wants the same handle on every game and social',
			'Creating a second identity for a project'
		],
		job: [
			'Claim one handle for {naming} that is free everywhere',
			'Check {naming} before registering it anywhere',
			'Pick a backup handle when the first choice is gone'
		],
		workaround: [
			'Tries each site one at a time',
			'Googles the handle',
			'Uses the platform signup form as a checker',
			'Keeps a list of variations'
		],
		pain: [
			'Handle checkers only cover big socials',
			'The platform says taken but the account looks dead',
			'The name collides with an old account',
			'Sites rate-limit after a few checks'
		],
		quote: [
			'Every checker I tried stopped at Instagram and Twitter.',
			'I just want the same name in five places.',
			'I am not making another account just to check a name.',
			'The good names are gone, so I need the leftovers fast.',
			'I will take a variation if I know what is free.',
			'Steam is the one everyone forgets.'
		],
		must: [
			'Gaming and social handles together',
			'No signup',
			'Free',
			'Works on the phone'
		],
		discovery: [
			['Discord', 22],
			['Reddit', 20],
			['TikTok', 15],
			['YouTube', 15],
			['Word of mouth', 18],
			['Google search', 10]
		],
		value: ['Breadth', 'Price', 'No account', 'Speed', 'Works on phone']
	},
	'Naming / domain professional': {
		scope: 'client work',
		sources: 'domain TLDs, RDAP, USPTO/EUIPO, socials',
		tech: [4, 5],
		freq: [
			['3-5', 15],
			['6-10', 30],
			['10+', 55]
		],
		budget: [
			['Free', 10],
			['One-off under €15', 15],
			['€15-50', 25],
			['€50-150', 30],
			['Over €150', 20]
		],
		trigger: [
			'A client naming project is due Friday',
			'Buying a portfolio and needs a fast read',
			'Filing a trademark and needs clearance',
			'Auditing a client brand across TLDs and socials',
			'Responding to a takeover inquiry'
		],
		job: [
			'Produce a defensible availability read for {naming}',
			'Screen a shortlist for {naming} before presenting it',
			'Document what is taken for {naming} and when it was checked'
		],
		workaround: [
			'Old desktop tools and manual RDAP queries',
			'A spreadsheet with one row per candidate',
			'Junior staff checking by hand',
			'Registrar search pages, one TLD at a time'
		],
		pain: [
			'Existing tools are old, single-TLD or ad-driven',
			'No bulk view',
			'Results differ from the registry',
			'No record of when the check was made'
		],
		quote: [
			'I need to show the client what was checked and when.',
			'Bulk matters more than beauty for me.',
			'Half these tools have not been updated in years.',
			'The registry is the only source I fully trust.',
			'I bill for judgement, not for 40 tabs.',
			'Screening 30 names by hand is a lost afternoon.'
		],
		must: [
			'True registry data',
			'Bulk checking',
			'Timestamped results',
			'Every TLD that matters'
		],
		discovery: [
			['Google search', 30],
			['Word of mouth', 25],
			['LinkedIn', 15],
			['Industry newsletter', 15],
			['Conference', 15]
		],
		value: ['Breadth', 'Documented rules', 'Speed', 'Timestamped results', 'Price']
	},
	'Verification / security': {
		scope: 'research',
		sources: 'socials, GitHub, domains, RDAP',
		tech: [4, 5],
		freq: [
			['3-5', 20],
			['6-10', 30],
			['10+', 50]
		],
		budget: [
			['Free', 25],
			['One-off under €15', 15],
			['€15-50', 25],
			['€50-150', 20],
			['Over €150', 15]
		],
		trigger: [
			'Checking whether an account is impersonating a client',
			'Mapping a target footprint',
			'Verifying handles a candidate claims',
			'A story needs the account history confirmed',
			'Recon before a test'
		],
		job: [
			'Establish where {naming} exists and where it does not',
			'Cross-reference {naming} across platforms quickly',
			'Produce evidence for a report on {naming}'
		],
		workaround: [
			'Manually cross-referencing handles',
			'Scripts against each platform',
			'A notes file per target',
			'Browser bookmarks and a lot of patience'
		],
		pain: [
			'Sites throttle or block automated checks',
			'Needs evidence of what was checked and when',
			'False positives from lookalike accounts',
			'No single view across platforms'
		],
		quote: [
			'I need to know it is the same handle, not a lookalike.',
			'When the site blocks me mid-check, the trail goes cold.',
			'I keep screenshots because the result is never reproducible.',
			'Attribution starts with a handle and a domain.',
			'I need a timestamp, not just a green tick.',
			'A dead account is still a data point.'
		],
		must: [
			'Reliable cross-platform identity',
			'No account and no stored history',
			'Clear per-source evidence',
			'Bulk or scripted access'
		],
		discovery: [
			['GitHub README', 20],
			['Security newsletter', 20],
			['Word of mouth', 20],
			['Reddit', 15],
			['Conference', 15],
			['Google search', 10]
		],
		value: ['Privacy', 'Breadth', 'Documented rules', 'No account', 'Speed']
	},
	'Domain / TLD only': {
		scope: 'business',
		sources: 'domain TLDs via RDAP (21 rows), no socials or packages',
		tech: [3, 5],
		freq: [
			['1', 30],
			['2', 25],
			['3-5', 25],
			['6-10', 10],
			['10+', 10]
		],
		budget: [
			['Free', 15],
			['One-off under €15', 15],
			['€15-50', 25],
			['€50-150', 25],
			['Over €150', 20]
		],
		trigger: [
			'Has the brand name and only the TLD is undecided',
			'The .com is taken and an alternative TLD has to be picked today',
			'Sweeping the TLD list after a rebrand to see what is still free',
			'Buying an aftermarket domain and checking the other TLDs around it',
			'A launch page is ready; only the domain is missing',
			'Wants to know which TLDs of a name are still unregistered'
		],
		job: [
			'See which TLDs are free for {naming} in one pass',
			'Compare TLD options for {naming} without a registrar tab per extension',
			'Check {naming} across all 21 TLD rows and nothing else'
		],
		workaround: [
			'Registrar search, one TLD at a time',
			'Tries .com first and stops when it is taken',
			'Uses a domain tool that upsells every TLD',
			'Asks the web host what is available'
		],
		pain: [
			'A registrar shows one TLD per search and pushes add-ons',
			'Existing checkers bundle socials and packages that are irrelevant here',
			'No quick view of which TLDs are free for the same label',
			'Prices and premium flags are mixed into availability',
			'Cannot tell registry truth from a reseller listing'
		],
		quote: [
			'I only care about the domain. Why am I looking at 500 social networks?',
			'Show me every TLD for one name, nothing else.',
			'The .com is gone. Is the .io free? The .dev? The .ai?',
			'I do not need handles, I need a domain.',
			'One page, one name, all the endings.',
			'I have the name. I am only picking the TLD.'
		],
		must: [
			'All 21 TLDs in one view',
			'No social or package rows in the way',
			'Registry truth (RDAP), not reseller guesses',
			'One pass, no account'
		],
		discovery: [
			['Google search', 30],
			['Word of mouth', 20],
			['Reddit', 15],
			['LinkedIn', 10],
			['X', 10],
			['Hacker News', 10],
			['Conference', 5]
		],
		value: ['Breadth of TLDs', 'Speed', 'Registry truth', 'No account', 'Price']
	},
	'Education / community / other': {
		scope: 'project',
		sources: 'domain, socials, GitHub, Discord',
		tech: [1, 4],
		freq: [
			['1', 50],
			['2', 30],
			['3-5', 15],
			['6-10', 5]
		],
		budget: [
			['Free', 62],
			['One-off under €15', 18],
			['€15-50', 12],
			['€50-150', 6],
			['Over €150', 2]
		],
		trigger: [
			'Naming a school project or portfolio',
			'Naming a lab, dataset or tool',
			'Naming a conference or meetup',
			'Naming a club or association',
			'Setting up a portfolio before applying',
			'Starting a hobby business after retiring',
			'Launching a campaign'
		],
		job: [
			'Choose a name for {naming} that fits the web and the socials',
			'Check {naming} before announcing it',
			'Find something free for {naming} on a small budget'
		],
		workaround: [
			'Checks a couple of sites',
			'Asks a friend who is good with computers',
			'Uses a free online checker',
			'Picks whatever the domain search shows'
		],
		pain: [
			'Does not know which platforms matter',
			'Free checkers give unclear answers',
			'No budget for a paid tool',
			'Finds out too late that the name is taken'
		],
		quote: [
			'I am not a developer, I just want a name that works.',
			'I do not have a budget for this.',
			'I picked the first free domain and regretted it.',
			'My students should see how this works.',
			'The club name was taken on every platform.',
			'I need a yes or no, not a report.'
		],
		must: [
			'Free',
			'Simple language',
			'Works on a phone',
			'Covers the obvious platforms'
		],
		discovery: [
			['Google search', 28],
			['Word of mouth', 22],
			['YouTube', 18],
			['TikTok', 12],
			['Reddit', 10],
			['School or workplace', 10]
		],
		value: ['Price', 'Simple language', 'Works on phone', 'Breadth', 'No account']
	}
};

const DEVICES = {
	'Dev / technical builder': [
		['Laptop', 55],
		['Desktop', 30],
		['Phone', 10],
		['Tablet', 5]
	],
	'Founder / business owner': [
		['Phone', 50],
		['Laptop', 40],
		['Desktop', 5],
		['Tablet', 5]
	],
	'Creator / personal brand': [
		['Phone', 65],
		['Laptop', 25],
		['Tablet', 5],
		['Desktop', 5]
	],
	'Social handle / community': [
		['Phone', 85],
		['Laptop', 12],
		['Tablet', 3]
	],
	'Naming / domain professional': [
		['Laptop', 60],
		['Desktop', 40]
	],
	'Verification / security': [
		['Laptop', 60],
		['Desktop', 40]
	],
	'Domain / TLD only': [
		['Laptop', 55],
		['Desktop', 30],
		['Phone', 15]
	],
	'Education / community / other': [
		['Phone', 55],
		['Laptop', 35],
		['Tablet', 5],
		['Desktop', 5]
	]
};

const AGE_BANDS = [
	[18, 24, 22],
	[25, 34, 34],
	[35, 44, 22],
	[45, 54, 13],
	[55, 64, 7],
	[65, 74, 2]
];

const FAMILY_AGE = {
	'Dev / technical builder': [
		[18, 24, 30],
		[25, 34, 42],
		[35, 44, 19],
		[45, 54, 7],
		[55, 64, 2]
	],
	'Founder / business owner': [
		[18, 24, 8],
		[25, 34, 30],
		[35, 44, 30],
		[45, 54, 20],
		[55, 64, 9],
		[65, 74, 3]
	],
	'Creator / personal brand': [
		[16, 21, 18],
		[22, 29, 36],
		[30, 39, 28],
		[40, 49, 12],
		[50, 59, 5],
		[60, 70, 1]
	],
	'Social handle / community': [
		[13, 17, 14],
		[18, 24, 42],
		[25, 34, 30],
		[35, 44, 10],
		[45, 54, 3],
		[55, 64, 1]
	],
	'Naming / domain professional': [
		[22, 29, 16],
		[30, 39, 34],
		[40, 49, 26],
		[50, 59, 17],
		[60, 69, 7]
	],
	'Verification / security': [
		[20, 27, 20],
		[28, 37, 38],
		[38, 47, 26],
		[48, 57, 12],
		[58, 67, 4]
	],
	'Domain / TLD only': [
		[18, 24, 8],
		[25, 34, 30],
		[35, 44, 28],
		[45, 54, 22],
		[55, 64, 10],
		[65, 74, 2]
	],
	'Education / community / other': [
		[16, 24, 24],
		[25, 34, 30],
		[35, 44, 20],
		[45, 54, 13],
		[55, 64, 8],
		[65, 78, 5]
	]
};

const TECH = {
	'Dev / technical builder': [
		[3, 10],
		[4, 55],
		[5, 35]
	],
	'Founder / business owner': [
		[1, 8],
		[2, 32],
		[3, 38],
		[4, 22]
	],
	'Creator / personal brand': [
		[1, 5],
		[2, 25],
		[3, 40],
		[4, 30]
	],
	'Social handle / community': [
		[2, 15],
		[3, 35],
		[4, 35],
		[5, 15]
	],
	'Naming / domain professional': [
		[4, 40],
		[5, 60]
	],
	'Verification / security': [
		[4, 35],
		[5, 65]
	],
	'Domain / TLD only': [
		[3, 15],
		[4, 45],
		[5, 40]
	],
	'Education / community / other': [
		[1, 10],
		[2, 35],
		[3, 35],
		[4, 20]
	]
};

// Sampling

const SEGMENT_WEIGHT = SEGMENTS.reduce((sum, s) => sum + s[2], 0);
const PANEL_SIZE = 500;

const quota = SEGMENTS.map(([family, label, weight]) => {
	const exact = (weight / SEGMENT_WEIGHT) * PANEL_SIZE;
	return { family, label, weight, exact, n: Math.floor(exact), frac: exact - Math.floor(exact) };
});

let allocated = quota.reduce((sum, q) => sum + q.n, 0);
for (const q of [...quota].sort((a, b) => b.frac - a.frac)) {
	if (allocated >= PANEL_SIZE) break;
	q.n += 1;
	allocated += 1;
}
for (const q of quota) if (q.n === 0) q.n = 1;

const USED_NAMES = new Set();

function nameFor(pool, gender) {
	const p = POOLS[pool];
	let name;
	do {
		const first =
			gender === 'Woman' ? pick(p.f) : gender === 'Man' ? pick(p.m) : pick([...p.f, ...p.m]);
		name = `${first} ${pick(p.l)}`;
	} while (USED_NAMES.has(name));
	USED_NAMES.add(name);
	return name;
}

const SEGMENT_SCOPE = {
	'Domain investor / flipper': 'portfolio',
	'Defensive registrant / TLD shopper': 'business'
};

const rows = [];
let pid = 0;

for (const seg of quota) {
	const tuple = SEGMENTS.find((s) => s[1] === seg.label);
	const [family, label, , naming] = tuple;
	const voice = VOICE[family];
	const occupation = tuple[4];

	for (let i = 0; i < seg.n; i += 1) {
		pid += 1;
		const gender = weighted([
			['Woman', 46],
			['Man', 50],
			['Non-binary', 3],
			['Prefer not to say', 1]
		]);
		const [country, pool, , language] = weighted(
			COUNTRIES.map((c) => [c, c[2]])
		);
		const ageBand =
			label === 'Teen choosing a first handle'
				? [13, 19]
				: label === 'Student (project / portfolio)'
					? [17, 26]
					: label === 'Retiree starting a hobby business'
						? [60, 78]
						: weighted(FAMILY_AGE[family].map(([lo, hi, w]) => [[lo, hi], w]));
		const age = int(ageBand[0], ageBand[1]);
		const fill = (text) => text.replaceAll('{naming}', naming);
		const budget = weighted(voice.budget);

		rows.push({
			id: `P${String(pid).padStart(3, '0')}`,
			name: nameFor(pool, gender),
			age,
			gender,
			country,
			city: weighted([
				['Large city', 32],
				['Mid-size city', 30],
				['Small town', 25],
				['Rural area', 13]
			]),
			language,
			occupation,
			segment: label,
			family,
			names_per_year: weighted(voice.freq),
			scope: SEGMENT_SCOPE[label] ?? voice.scope,
			tech_literacy: weighted(TECH[family]),
			device: weighted(DEVICES[family]),
			platforms: voice.sources,
			trigger: fill(pick(voice.trigger)),
			job: fill(pick(voice.job)),
			workaround: pick(voice.workaround),
			pain: pick(voice.pain),
			quote: pick(voice.quote),
			must_have: pick(voice.must),
			budget,
			willingness:
				budget === 'Free'
					? 'Free only'
					: budget === 'One-off under €15' || budget === '€15-50'
						? 'Would pay once'
						: budget === '€50-150'
							? 'Would pay once or subscribe'
							: 'Would consider a subscription',
			discovery: weighted(voice.discovery),
			value: pick(voice.value)
		});
	}
}

// ---------------------------------------------------------------------------
// Output

function csvField(value) {
	return `"${String(value).replaceAll('"', '""')}"`;
}

const COLUMNS = Object.keys(rows[0]);
const csv = [COLUMNS.join(','), ...rows.map((r) => COLUMNS.map((c) => csvField(r[c])).join(','))].join('\n');

writeFileSync(join(HERE, 'panel.csv'), `${csv}\n`);
writeFileSync(join(HERE, 'panel.json'), `${JSON.stringify(rows, null, '\t')}\n`);

// Audience table, ordered by share of the need.
const share = quota
	.map((q) => ({
		...q,
		percent: Math.round((q.weight / SEGMENT_WEIGHT) * 1000) / 10
	}))
	.sort((a, b) => b.percent - a.percent);

// Absorb the 1-decimal rounding residue in the largest segment so the table
// totals exactly 100.0%.
const residue = Math.round((100 - share.reduce((sum, s) => sum + s.percent, 0)) * 10) / 10;
share[0].percent = Math.round((share[0].percent + residue) * 10) / 10;

const pct = (n) => n.toFixed(1);

const audience = `# Target audience

The people who need a name-availability check, modelled as wide as the
product can credibly serve. Weights are relative, not survey data: they
combine an estimate of how many people do this work with how often the
name actually has to be checked. The panel below is drawn from them.

## Flat list, most to least popular

| # | Segment | Group | Share | Panel |
| --- | --- | --- | --- | --- |
${share.map((s, i) => `| ${i + 1} | ${s.label} | ${s.family} | ${pct(s.percent)}% | ${s.n} |`).join('\n')}

Total: 100.0% across ${share.length} segments, ${PANEL_SIZE} people.
`;

writeFileSync(join(HERE, 'audience.md'), audience);

const count = (key) => {
	const m = new Map();
	for (const r of rows) m.set(r[key], (m.get(r[key]) ?? 0) + 1);
	return [...m.entries()].sort((a, b) => b[1] - a[1]);
};

const band = (age) =>
	age < 18 ? 'Under 18' : age < 25 ? '18-24' : age < 35 ? '25-34' : age < 45 ? '35-44' : age < 55 ? '45-54' : age < 65 ? '55-64' : '65+';

const summary = `# Panel composition (n = ${PANEL_SIZE})

## Group

${count('family')
	.map(([k, v]) => `- ${k}: ${v}`)
	.join('\n')}

## Age band

${[...new Set(rows.map((r) => band(r.age)))]
	.sort()
	.map((b) => `- ${b}: ${rows.filter((r) => band(r.age) === b).length}`)
	.join('\n')}

## Gender

${count('gender')
	.map(([k, v]) => `- ${k}: ${v}`)
	.join('\n')}

## Country (top 20 of ${new Set(rows.map((r) => r.country)).size})

${count('country')
	.slice(0, 20)
	.map(([k, v]) => `- ${k}: ${v}`)
	.join('\n')}

## Tech literacy (1-5)

${[1, 2, 3, 4, 5].map((n) => `- ${n}: ${rows.filter((r) => r.tech_literacy === n).length}`).join('\n')}

## Device

${count('device')
	.map(([k, v]) => `- ${k}: ${v}`)
	.join('\n')}

## Budget

${count('budget')
	.map(([k, v]) => `- ${k}: ${v}`)
	.join('\n')}

## Discovery

${count('discovery')
	.map(([k, v]) => `- ${k}: ${v}`)
	.join('\n')}

## What they value

${count('value')
	.map(([k, v]) => `- ${k}: ${v}`)
	.join('\n')}
`;

writeFileSync(join(HERE, 'panel-summary.md'), summary);

console.log(`panel.csv: ${rows.length} rows, ${COLUMNS.length} columns`);
console.log(`segments: ${share.length}, total share ${pct(share.reduce((s, q) => s + q.percent, 0))}%`);
console.log(`countries: ${new Set(rows.map((r) => r.country)).size}`);
