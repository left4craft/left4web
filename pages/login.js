import { Button, LoginForm, PageHero } from '@left4craft/ui';
import { login } from '@left4craft/ui/scenes/login';
import { useRouter } from 'next/router';
import { useEffect, useRef, useState } from 'react';
import { authClient } from '../utils/auth-client';

export default function Login() {
	const { query } = useRouter();
	const callbackURL = typeof query.callbackUrl === 'string' ? query.callbackUrl : '/shop';
	const [pending, setPending] = useState(null);
	const [sentTo, setSentTo] = useState('');
	const [error, setError] = useState(null);
	const confirmation = useRef(null);
	const form = useRef(null);
	const returning = useRef(false);

	useEffect(() => {
		if (sentTo) confirmation.current?.focus();
		else if (returning.current) form.current?.querySelector('input[name="email"]')?.focus();
	}, [sentTo]);

	async function signIn(method, email) {
		if (pending) return;
		const byEmail = method === 'email';
		if (byEmail && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
			setError({ email: 'Please enter a valid email address.' });
			return;
		}

		setError(null);
		setPending(method);
		const fallback = byEmail ? 'Could not send the sign-in link. Please try again.' : 'Could not log in with Discord. Please try again.';
		try {
			const result = byEmail
				? await authClient.signIn.magicLink({ callbackURL, email })
				: await authClient.signIn.social({ callbackURL, provider: 'discord' });
			if (result.error) setError({ [method]: result.error.message || fallback });
			else if (byEmail) setSentTo(email);
		} catch {
			setError({ [method]: fallback });
		} finally {
			setPending(null);
		}
	}

	return (
		<PageHero scene={login} title={sentTo ? 'Check your email' : 'Log in'}>
			{sentTo ? (
				<div className="grid min-w-0 gap-5 justify-items-start">
					<p ref={confirmation} tabIndex={-1} role="status" className="wrap-anywhere">
						We sent a sign-in link to <strong>{sentTo}</strong>.
					</p>
					<Button
						variant="secondary"
						onClick={() => {
							returning.current = true;
							setSentTo('');
						}}
					>
						Use another email
					</Button>
				</div>
			) : (
				<fieldset ref={form} className="requires-js w-full min-w-0 max-w-96" disabled={!!pending} onChange={() => setError(null)}>
					<LoginForm
						onEmail={(email) => signIn('email', email.trim())}
						pending={pending === 'email'}
						error={error?.email}
						provider={
							<>
								<Button variant="secondary" onClick={() => signIn('discord')}>
									{pending === 'discord' ? 'Connecting…' : 'Continue with Discord'}
								</Button>
								{error?.discord && (
									<div role="alert" className="text-sm text-(--l4c-danger)">
										{error.discord}
									</div>
								)}
							</>
						}
					/>
				</fieldset>
			)}
			<p className="static-only">Enable JavaScript to log in.</p>
		</PageHero>
	);
}
