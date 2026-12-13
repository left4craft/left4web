import { ButtonLink, DataTable, Feedback } from '@left4craft/ui';

function amount(value, currency) {
	const format = new Intl.NumberFormat('en-US', { currency, style: 'currency' });
	return format.format(value / 10 ** format.resolvedOptions().maximumFractionDigits);
}

export default function History({ orders }) {
	if (!orders.length) return <Feedback state="empty" title="No purchases yet" />;
	return (
		<DataTable caption="Recent payments">
			<thead>
				<tr>
					<th scope="col">Purchase</th>
					<th scope="col">Date</th>
					<th scope="col">Total</th>
					<th scope="col">Refund</th>
					<th scope="col">Receipt</th>
				</tr>
			</thead>
			<tbody>
				{orders.map((order) => {
					const { id, timestamp, name, refund, receipt, currency } = order;
					const date = new Date(timestamp).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
					return (
						<tr key={id}>
							<td className="font-bold">{name}</td>
							<td>{date}</td>
							<td>{amount(order.amount, currency)}</td>
							<td data-refund={refund > 0}>{refund ? amount(refund, currency) : '—'}</td>
							<td>
								{receipt ? (
									<ButtonLink href={receipt} size="small" target="_blank" rel="noreferrer" aria-label={`View receipt for ${name} on ${date}`}>
										View receipt
									</ButtonLink>
								) : (
									'Receipt unavailable'
								)}
							</td>
						</tr>
					);
				})}
			</tbody>
		</DataTable>
	);
}
