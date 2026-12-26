export const offers = {
	forever: { cents: 2999, label: 'Forever', mode: 'payment', title: 'Patron, forever' },
	monthly: { cents: 499, label: 'Monthly', mode: 'subscription', recurring: { interval: 'month' }, title: 'Patron, monthly' }
};

export const price = (plan) => `$${(offers[plan].cents / 100).toFixed(2)}`;
