// Keep the same category and item order as the server-rendered catalog.
export function catalogJsonLd(catalog) {
	const products = Object.values(catalog).flat();
	if (!products.length) return null;
	const list = {
		'@context': 'https://schema.org',
		'@type': 'ItemList',
		itemListElement: products.map(({ name }, i) => ({ '@type': 'ListItem', name, position: i + 1 })),
		name: 'One-time purchases',
		numberOfItems: products.length
	};
	// Product names come from Stripe and must never close the script element.
	return JSON.stringify(list).replaceAll('<', '\\u003c');
}
