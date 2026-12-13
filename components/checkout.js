import { Button, Callout, Feedback, Panel, RecipientForm } from '@left4craft/ui';
import Image from 'next/image';
import { useState } from 'react';
import { signIn, useSession } from '../utils/auth-client';
import { rememberCheckout } from '../utils/cart';

export function CheckoutLoading({ title }) {
	return (
		<>
			<div className="requires-js">
				<Feedback state="loading" title={title} />
			</div>
			<p className="static-only">Enable JavaScript to verify your Minecraft account and check out.</p>
		</>
	);
}

async function lookupPlayer(username) {
	const response = await fetch(`/api/minecraft/getuuid/${encodeURIComponent(username)}`);
	const { id, name, success } = await response.json();
	if (!response.ok || !success || !name || !/^[a-f0-9]{32}$/i.test(id)) throw new Error('Player not found');

	const uuid = id.replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, '$1-$2-$3-$4-$5');
	return {
		name,
		skin: (
			<Image
				src={`https://mc-heads.net/body/${uuid}/right/`}
				alt={`${name}’s Minecraft skin`}
				width={90}
				height={216}
				draggable={false}
				unoptimized
			/>
		),
		uuid
	};
}

export default function Checkout({ endpoint, children }) {
	const { data: session, isPending, error, refetch } = useSession();
	const [pending, setPending] = useState(false);
	const [failure, setFailure] = useState('');

	async function startPayment({ name, uuid }) {
		setFailure('');
		setPending(true);
		try {
			const params = new URLSearchParams({ user: name, uuid });
			const response = await fetch(`${endpoint}?${params}`, { cache: 'no-store' });
			const result = await response.json();
			if (response.ok && result.success && result.url) {
				if (endpoint === '/api/stripe/checkout') rememberCheckout(result.session_id);
				window.location.assign(result.url);
				return;
			}
			if (result.error === 'Unauthorized') {
				setFailure(<Button onClick={signIn}>Log in again to continue</Button>);
			} else if (result.error === 'Invalid cart') {
				setFailure('Your cart has changed. Return to the shop and check your items.');
			} else {
				setFailure('Could not open Stripe. Please try again.');
			}
		} catch {
			setFailure('Could not reach checkout. Check your connection and try again.');
		}
		setPending(false);
	}

	return (
		<div className="grid items-start gap-6 md:grid-cols-2">
			<Panel className="catalog-cart grid min-w-0 gap-4" inert={pending}>
				{children}
				<p>Review your total and apply a discount code on Stripe.</p>
			</Panel>
			<Panel className="grid min-w-0 gap-4 wrap-anywhere">
				<h2>Recipient</h2>
				{isPending ? (
					<Feedback state="loading" title="Checking account…" />
				) : error && error.status !== 401 ? (
					<Feedback state="error" title="Could not check your account" retry={() => refetch()} />
				) : !session ? (
					<>
						<p>You can buy for yourself or another Minecraft player.</p>
						<Button onClick={signIn}>Log in to continue</Button>
					</>
				) : (
					<>
						<p>
							We’ll send your receipt to <strong>{session.user.email}</strong>.
						</p>
						<RecipientForm
							key={session.user.id}
							lookup={(name) => {
								setFailure('');
								return lookupPlayer(name);
							}}
							onConfirm={startPayment}
							pending={pending}
							submitLabel="Continue to Stripe"
							terms={
								<>
									I agree to the{' '}
									<a href="/tos" target="_blank" rel="noreferrer">
										Terms of Service
									</a>{' '}
									and{' '}
									<a href="/privacy" target="_blank" rel="noreferrer">
										Privacy Policy
									</a>
								</>
							}
						/>
						{failure && <Callout tone="error">{failure}</Callout>}
					</>
				)}
			</Panel>
		</div>
	);
}
