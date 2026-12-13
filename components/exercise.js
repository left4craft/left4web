import { Button, PageHero, Panel } from '@left4craft/ui';
import { useState } from 'react';

export function Exercise({ title, scene }) {
	const [count, setCount] = useState(1);
	return (
		<>
			<PageHero title={title} scene={scene} />
			<Panel className="mx-auto grid w-full max-w-sm gap-5 text-center">
				<h2>FizzBuzz</h2>
				<output className="font-display text-6xl text-ember" aria-label="Result">
					{fizzBuzz(count)}
				</output>
				<Button className="requires-js" onClick={() => setCount(count + 1)}>
					Add 1
				</Button>
				<p className="static-only">Enable JavaScript to play FizzBuzz.</p>
			</Panel>
		</>
	);
}

function fizzBuzz(count) {
	if (count % 15 === 0) return 'FizzBuzz';
	if (count % 5 === 0) return 'Buzz';
	if (count % 3 === 0) return 'Fizz';
	return count;
}
