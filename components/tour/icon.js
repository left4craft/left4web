const shapes = {
	book: <path d="M12 6C9 4 6 4 2 4v15q6-1 10 1 4-2 10-1V4q-6 0-10 2v14" />,
	classic: (
		<>
			<rect x="3" y="4" width="18" height="16" rx="2" />
			<path d="M3 9h18M7 6.5h.1M10 6.5h.1" />
		</>
	),
	close: <path d="M5 5l14 14M5 19 19 5" />,
	discord: (
		<path
			fill="currentColor"
			stroke="none"
			d="M20.3 4.4A19 19 0 0 0 15.6 3l-.6 1.3a17 17 0 0 0-6 0L8.3 3a18 18 0 0 0-4.7 1.4C.8 8.6-.2 12.9.2 17.1a18 18 0 0 0 5.7 2.95l1.2-2a10 10 0 0 1-1.8-.9l.5-.38a13 13 0 0 0 12.4 0l.5.38c-.55.35-1.2.67-1.8.9l1.2 2a18 18 0 0 0 5.7-2.95C24.3 12.1 23 8 20.3 4.4ZM8 15c-1.2 0-2.1-1-2.1-2.4S6.8 10.2 8 10.2s2.1 1 2.1 2.4S9.2 15 8 15Zm8 0c-1.2 0-2.1-1-2.1-2.4s.9-2.4 2.1-2.4 2.1 1 2.1 2.4S17.2 15 16 15Z"
		/>
	),
	expand: <path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5" />,
	external: <path d="M5 19 19 5M7 5h12v12" />,
	left: <path d="M20 12H4m7-7-7 7 7 7" />,
	menu: <path d="M4 8h16M4 16h16" />,
	shrink: <path d="M4 9h5V4m6 0v5h5m0 6h-5v5m-6 0v-5H4" />
};
export function Icon({ name }) {
	return (
		<svg
			width="20"
			height="20"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth="2"
			strokeLinejoin="round"
			strokeLinecap="round"
			aria-hidden="true"
		>
			{shapes[name]}
		</svg>
	);
}
