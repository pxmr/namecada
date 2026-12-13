const input = document.querySelector('[data-filter]');
const status = document.querySelector('[data-status]');
const count = document.querySelector('[data-count]');
const rows = [...document.querySelectorAll('[data-source]')];

if (input && status && count && rows.length) {
	const apply = () => {
		const query = input.value.trim().toLowerCase();
		const wanted = status.value;
		let shown = 0;

		for (const row of rows) {
			const matches =
				(wanted === 'all' || row.dataset.status === wanted) &&
				(!query || row.dataset.search.includes(query));
			row.hidden = !matches;
			if (matches) shown += 1;
		}

		count.textContent = `${shown} of ${rows.length} sources`;
	};

	input.addEventListener('input', apply);
	status.addEventListener('change', apply);
	apply();
}
