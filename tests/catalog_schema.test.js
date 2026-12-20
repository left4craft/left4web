import assert from 'node:assert/strict';
import { test } from 'node:test';
import { catalogJsonLd } from '../utils/catalog_schema.js';

test('the shop omits structured data when Stripe returns no products', () => {
	assert.equal(catalogJsonLd({}), null);
});

test('the published list follows the visible product order and keeps names inside the script', () => {
	const name = 'Keys </script><script> & coins';
	const json = catalogJsonLd({
		'Cosmetic Coins': [{ name }],
		'Lifetime Ranks': [{ id: 'price_example', name: 'User+' }, { name: 'User++' }]
	});
	assert.doesNotMatch(json, /<|price_example/);
	const list = JSON.parse(json);
	assert.equal(list['@type'], 'ItemList');
	assert.equal(list.numberOfItems, 3);
	assert.deepEqual(
		list.itemListElement,
		[name, 'User+', 'User++'].map((item, i) => ({ '@type': 'ListItem', name: item, position: i + 1 }))
	);
});
