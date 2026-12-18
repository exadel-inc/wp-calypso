/**
 * @vitest-environment jsdom
 */
import { useBreakpoint } from '@automattic/viewport-react';
import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import ResponsiveToolbarGroup from '../index';

vi.mock( '@automattic/viewport-react', () => ( { useBreakpoint: vi.fn() } ) );

type ObserverRecord = { callback: IntersectionObserverCallback; target: Element };
let observers: ObserverRecord[] = [];

class MockIntersectionObserver {
	callback: IntersectionObserverCallback;
	constructor( callback: IntersectionObserverCallback ) {
		this.callback = callback;
	}
	observe( target: Element ) {
		observers.push( { callback: this.callback, target } );
	}
	disconnect() {
		observers = observers.filter( ( { callback } ) => callback !== this.callback );
	}
}

// Reports each shadow item as intersecting the container by the given ratio, in item order.
function intersect( ratios: number[] ) {
	act( () => {
		observers.forEach( ( { callback, target }, index ) =>
			callback(
				[ { intersectionRatio: ratios[ index ], target } as IntersectionObserverEntry ],
				{} as IntersectionObserver
			)
		);
	} );
}

const ITEMS = [ 'Item 0', 'Item 1', 'Item 2', 'Item 3' ];

function renderGroup( props: Partial< Parameters< typeof ResponsiveToolbarGroup >[ 0 ] > = {} ) {
	return render(
		<ResponsiveToolbarGroup { ...props }>
			{ ITEMS.map( ( item ) => (
				<span key={ item }>{ item }</span>
			) ) }
		</ResponsiveToolbarGroup>
	);
}

function getGroupedList( container: HTMLElement ) {
	return container.querySelector( '.responsive-toolbar-group__grouped-list' ) as HTMLElement;
}

describe( 'ResponsiveToolbarGroup', () => {
	beforeEach( () => {
		observers = [];
		vi.stubGlobal( 'IntersectionObserver', MockIntersectionObserver );
		Element.prototype.scrollIntoView = vi.fn();
		vi.mocked( useBreakpoint ).mockReturnValue( false );
	} );

	afterEach( () => {
		vi.unstubAllGlobals();
	} );

	describe( 'desktop', () => {
		it( 'renders the dropdown group', () => {
			const { container } = renderGroup();

			expect(
				container.querySelector( '.responsive-toolbar-group__dropdown' )
			).toBeInTheDocument();
			expect(
				container.querySelector( '.responsive-toolbar-group__swipe' )
			).not.toBeInTheDocument();
		} );

		it( 'renders the children that fit in the list', () => {
			const { container } = renderGroup();

			intersect( [ 1, 1, 1, 1 ] );

			const groupedList = within( getGroupedList( container ) );
			ITEMS.forEach( ( item ) =>
				expect( groupedList.getByRole( 'button', { name: item } ) ).toBeInTheDocument()
			);
			expect( groupedList.queryByRole( 'button', { name: 'More' } ) ).not.toBeInTheDocument();
		} );

		it( 'renders the children that overflow in the more dropdown', async () => {
			const { container } = renderGroup();

			intersect( [ 1, 1, 0.5, 0 ] );

			const groupedList = within( getGroupedList( container ) );
			expect( groupedList.getByRole( 'button', { name: 'Item 0' } ) ).toBeInTheDocument();
			[ 'Item 1', 'Item 2', 'Item 3' ].forEach( ( item ) =>
				expect( groupedList.queryByRole( 'button', { name: item } ) ).not.toBeInTheDocument()
			);

			await userEvent.click( groupedList.getByRole( 'button', { name: 'More' } ) );

			[ 'Item 1', 'Item 2', 'Item 3' ].forEach( ( item ) =>
				expect( screen.getByRole( 'menuitem', { name: item } ) ).toBeInTheDocument()
			);
			expect( screen.queryByRole( 'menuitem', { name: 'Item 0' } ) ).not.toBeInTheDocument();
		} );

		it( 'calls onClick with the index of the clicked child', async () => {
			const onClick = vi.fn();
			const { container } = renderGroup( { onClick } );

			intersect( [ 1, 1, 0.5, 0 ] );

			const groupedList = within( getGroupedList( container ) );
			await userEvent.click( groupedList.getByRole( 'button', { name: 'Item 0' } ) );
			expect( onClick ).toHaveBeenLastCalledWith( 0 );

			await userEvent.click( groupedList.getByRole( 'button', { name: 'More' } ) );
			await userEvent.click( screen.getByRole( 'menuitem', { name: 'Item 2' } ) );
			expect( onClick ).toHaveBeenLastCalledWith( 2 );
			expect( onClick ).toHaveBeenCalledTimes( 2 );
		} );

		it( 'marks the child at initialActiveIndex as selected', async () => {
			const { container } = renderGroup( { initialActiveIndex: 2 } );

			intersect( [ 1, 1, 0.5, 0 ] );

			const groupedList = within( getGroupedList( container ) );
			expect( groupedList.getByRole( 'button', { name: 'Item 0' } ) ).toHaveAttribute(
				'aria-pressed',
				'false'
			);
			expect( groupedList.getByRole( 'button', { name: 'More' } ) ).toHaveAttribute(
				'aria-pressed',
				'true'
			);

			await userEvent.click( groupedList.getByRole( 'button', { name: 'More' } ) );

			expect( screen.getByRole( 'menuitem', { name: 'Item 2' } ) ).toHaveClass( 'is-selected' );
			expect( screen.getByRole( 'menuitem', { name: 'Item 1' } ) ).not.toHaveClass( 'is-selected' );
		} );
	} );

	describe( 'mobile', () => {
		beforeEach( () => {
			vi.mocked( useBreakpoint ).mockReturnValue( true );
		} );

		it( 'renders the swipe group with every child', () => {
			const { container } = renderGroup();

			expect( container.querySelector( '.responsive-toolbar-group__swipe' ) ).toBeInTheDocument();
			expect(
				container.querySelector( '.responsive-toolbar-group__dropdown' )
			).not.toBeInTheDocument();
			ITEMS.forEach( ( item ) =>
				expect( screen.getByRole( 'button', { name: item } ) ).toBeInTheDocument()
			);
		} );

		it( 'renders the dropdown group when swipe is disabled', () => {
			const { container } = renderGroup( { swipeEnabled: false } );

			expect(
				container.querySelector( '.responsive-toolbar-group__dropdown' )
			).toBeInTheDocument();
		} );

		it( 'calls onClick with the index of the clicked child', async () => {
			const onClick = vi.fn();
			renderGroup( { onClick } );

			await userEvent.click( screen.getByRole( 'button', { name: 'Item 3' } ) );

			expect( onClick ).toHaveBeenCalledWith( 3 );
		} );

		it( 'marks the child at initialActiveIndex as selected', () => {
			renderGroup( { initialActiveIndex: 1 } );

			expect( screen.getByRole( 'button', { name: 'Item 1' } ) ).toHaveAttribute(
				'aria-pressed',
				'true'
			);
			expect( screen.getByRole( 'button', { name: 'Item 0' } ) ).toHaveAttribute(
				'aria-pressed',
				'false'
			);
		} );
	} );
} );
