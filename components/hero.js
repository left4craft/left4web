import PropTypes from 'prop-types';

export function Hero({ title }) {
	return (
		<div className="text-white text-center text-4xl sm:text-6xl bg-hero-1 bg-center bg-cover h-40 sm:h-80 font-bold grid place-items-center px-4">
			<h1>{title}</h1>
		</div>
	);
}

Hero.propTypes = { title: PropTypes.string };
