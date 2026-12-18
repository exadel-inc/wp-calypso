/**
 * @vitest-environment jsdom
 */
import { fireEvent, render, screen } from '@testing-library/react';
import { vi } from 'vitest';
import { TitleFormatEditor } from '..';

describe( 'TitleFormatEditor', () => {
	beforeAll( () => {
		window.scrollTo = vi.fn();
	} );

	test( 'adds a token to the Draft.js editor state', () => {
		const onChange = vi.fn();

		render(
			<TitleFormatEditor
				onChange={ onChange }
				shouldShowSeoArchiveTitleButton={ false }
				titleData={ {
					post: { title: 'Example title' },
					site: { description: 'Example tagline', name: 'Example site' },
				} }
				titleFormats={ [] }
				tokens={ { siteName: 'Site Name' } }
				translate={ ( value ) => value }
				type={ { label: 'Post title', value: 'posts' } }
			/>
		);

		fireEvent.click( screen.getByText( 'Site Name' ) );

		expect( onChange ).toHaveBeenCalledWith( 'posts', [ { type: 'siteName' } ] );
	} );

	test( 'separates consecutive tokens with a space', () => {
		const onChange = vi.fn();

		render(
			<TitleFormatEditor
				onChange={ onChange }
				shouldShowSeoArchiveTitleButton={ false }
				titleData={ {
					post: { title: 'Example title' },
					site: { description: 'Example tagline', name: 'Example site' },
				} }
				titleFormats={ [] }
				tokens={ { siteName: 'Site Name', tagline: 'Tagline' } }
				translate={ ( value ) => value }
				type={ { label: 'Front page', value: 'frontPage' } }
			/>
		);

		fireEvent.click( screen.getByText( 'Site Name' ) );
		fireEvent.click( screen.getByText( 'Tagline' ) );

		expect( onChange ).toHaveBeenLastCalledWith( 'frontPage', [
			{ type: 'siteName' },
			{ type: 'string', value: ' ' },
			{ type: 'tagline' },
		] );
	} );
} );
