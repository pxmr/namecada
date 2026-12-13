// Legal identity and hosting details. Placeholders render until filled; the
// build warns, so a deploy can accidentally ship them. `docs/legal.md` records
// why the legal notice can stay anonymous while the privacy notice cannot.
//
// LCEN art. 1-1 II: a non-professional individual may publish only the host's
// identity and address, provided they gave their own identity to the host
// (the judicial authority can obtain it; the public has no on-demand right).
// GDPR art. 13(1)(a): the privacy notice must still identify the controller
// and give their contact details.

export const LEGAL = {
	// The privacy notice's controller. A name or entity, plus the contact below;
	// "the publisher of Namecada" alone is not an identity.
	controller: 'TODO: controller identity for the privacy notice',
	contact: 'TODO: contact email',
	// OVHcloud's published legal entity, address and support number.
	hostName: 'OVH SAS (OVHcloud)',
	hostAddress: '2 rue Kellermann, 59100 Roubaix, France',
	hostPhone: '+33 9 72 10 10 07 (1007 from France)',
	hostRetention: 'TODO: access-log retention',
	copyright: 'The Namecada Authors',
	jurisdiction: 'France',
	updated: '13 December 2026'
};

const REQUIRED = ['controller', 'contact', 'hostName', 'hostAddress', 'hostPhone', 'hostRetention'];

export function missingLegal() {
	return REQUIRED.filter((key) => LEGAL[key].startsWith('TODO'));
}
