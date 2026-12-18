/**
 * @vitest-environment jsdom
 */
import { act, fireEvent, render, screen } from '@testing-library/react';
import { vi } from 'vitest';
import DotPager from '../';

describe( 'DotPager', () => {
	beforeEach( () => vi.useFakeTimers() );
	afterEach( () => vi.useRealTimers() );

	const currentPageLabel = () =>
		screen.getByRole( 'listitem', { current: 'page' } ).querySelector( 'button' )?.ariaLabel;

	test( 'pauses auto-rotation while the mouse is over the pager', () => {
		const { container } = render(
			<DotPager rotateTime={ 1000 }>
				<div>Page 1</div>
				<div>Page 2</div>
				<div>Page 3</div>
			</DotPager>
		);

		act( () => vi.advanceTimersByTime( 1000 ) );
		expect( currentPageLabel() ).toBe( 'Page 2 of 3' );

		fireEvent.mouseEnter( container.firstChild as Element );
		act( () => vi.advanceTimersByTime( 5000 ) );
		expect( currentPageLabel() ).toBe( 'Page 2 of 3' );

		fireEvent.mouseLeave( container.firstChild as Element );
		act( () => vi.advanceTimersByTime( 1000 ) );
		expect( currentPageLabel() ).toBe( 'Page 3 of 3' );
	} );
} );
