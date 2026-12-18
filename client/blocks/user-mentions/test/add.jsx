/**
 * @vitest-environment jsdom
 */
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { forwardRef } from 'react';
import addUserMentions from '../add';

const Input = addUserMentions(
	forwardRef( ( { suggestions, ...props }, ref ) => (
		<textarea aria-label="Comment" ref={ ref } { ...props } />
	) )
);

const suggestions = [
	{ ID: 1, user_login: 'acbla', display_name: 'Bla Ac' },
	{ ID: 2, user_login: 'blowfish', display_name: 'Blow Fish' },
	{ ID: 3, user_login: 'alxblo', display_name: 'Blo Alx' },
	{ ID: 4, user_login: 'carol', display_name: 'Carol' },
	{ ID: 5, user_login: 'blue', display_name: 'Blue' },
];

describe( 'addUserMentions', () => {
	it( 'lists suggestions whose login starts with the query first', async () => {
		const user = userEvent.setup();
		render( <Input suggestions={ suggestions } /> );

		await user.type( screen.getByRole( 'textbox', { name: 'Comment' } ), '@bl' );

		const usernames = screen
			.getAllByRole( 'menuitem' )
			.map( ( item ) => item.querySelector( '.user-mentions__username' ).textContent );

		expect( usernames ).toEqual( [ '@blowfish', '@blue', '@acbla', '@alxblo' ] );
	} );
} );
