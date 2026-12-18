/**
 * @vitest-environment jsdom
 */
import { screen } from '@testing-library/react';
import { vi } from 'vitest';
import { renderWithProvider } from 'calypso/test-helpers/testing-library';
import PeopleListItem from '../index';
import type { Member, SiteDetails } from '@automattic/data-stores';

vi.mock( 'calypso/my-sites/people/people-profile', () => ( { default: () => null } ) );
vi.mock( 'calypso/state/sites/selectors', () => ( { isSimpleSite: () => false } ) );

const site = {
	ID: 1,
	slug: 'example.com',
	capabilities: { promote_users: true },
} as unknown as SiteDetails;

const renderItem = ( role: string ) =>
	renderWithProvider(
		<PeopleListItem
			site={ site }
			user={ { ID: 2, login: 'jane', email: 'jane@example.com', roles: [ role ] } as Member }
		/>
	);

describe( 'PeopleListItem', () => {
	it( 'shows the invite button for an unlinked user', () => {
		renderItem( 'editor' );

		expect( screen.getByRole( 'button', { name: 'Invite' } ) ).toBeVisible();
	} );

	it( 'does not show the invite button for a WooCommerce customer', () => {
		renderItem( 'customer' );

		expect( screen.queryByRole( 'button', { name: 'Invite' } ) ).not.toBeInTheDocument();
	} );
} );
