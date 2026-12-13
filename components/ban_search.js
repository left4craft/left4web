import { Button, SearchField, SelectField } from '@left4craft/ui';
import { useState } from 'react';

export function SearchBar() {
	const [error, setError] = useState('');
	const [pending, setPending] = useState(false);

	async function search(event) {
		event.preventDefault();
		const form = new FormData(event.currentTarget);
		const name = form.get('name').trim();
		const direction = form.get('scope');

		if (!name) {
			setError('Enter a username or UUID.');
			return;
		}

		setError('');
		setPending(true);
		try {
			const response = await fetch(`/api/punishments/check?name=${encodeURIComponent(name)}`);
			const data = await response.json();
			if (response.ok && data.success && data.result?.uuid) {
				window.location.assign(`/punishments/${direction}/${encodeURIComponent(data.result.uuid)}/1`);
				return;
			}
			setError(data.message || 'Player not found.');
		} catch {
			setError('The player search failed. Please try again.');
		}
		setPending(false);
	}

	return (
		<search className="requires-js">
			<form className="moderation-search" onSubmit={search} onChange={() => setError('')}>
				<SelectField label="Search for records" name="scope" defaultValue="for" disabled={pending}>
					<option value="for">Punishments for</option>
					<option value="by">Punishments by</option>
				</SelectField>
				<SearchField
					label="Minecraft username or UUID"
					placeholder="Username or UUID"
					name="name"
					autoCapitalize="none"
					spellCheck={false}
					required
					disabled={pending}
					aria-describedby={error ? 'search-error' : undefined}
				/>
				<Button type="submit" disabled={pending}>
					{pending ? 'Searching…' : 'Search'}
				</Button>
				{error && (
					<p id="search-error" role="alert">
						{error}
					</p>
				)}
			</form>
		</search>
	);
}
