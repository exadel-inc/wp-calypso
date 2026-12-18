/**
 * @vitest-environment jsdom
 */
import page from '@automattic/calypso-router';
import { vi } from 'vitest';
import { browsePluginsOrPlugin, redirectSearchToQuery, relatedPlugins } from '../controller';
import PluginNotFound from '../plugin-not-found';

describe( 'plugin routes with a slug that is not valid URI encoding', () => {
	test( 'browsePluginsOrPlugin renders the not-found view', () => {
		const next = vi.fn();
		const context = { path: '/plugins/%', params: { plugin: '%' }, query: {} };

		browsePluginsOrPlugin( context, next );

		expect( context.primary.type ).toBe( PluginNotFound );
		expect( next ).toHaveBeenCalledTimes( 1 );
	} );

	test( 'relatedPlugins renders the not-found view', () => {
		const next = vi.fn();
		const context = { path: '/plugins/%/related', params: { plugin: '%' }, query: {} };

		relatedPlugins( context, next );

		expect( context.primary.type ).toBe( PluginNotFound );
		expect( next ).toHaveBeenCalledTimes( 1 );
	} );
} );

describe( 'redirectSearchToQuery', () => {
	test( 'redirects the client to the search query URL', () => {
		const redirect = vi.spyOn( page, 'redirect' ).mockImplementation( () => {} );

		redirectSearchToQuery( { params: { keyword: 'contact+form' } } );

		expect( redirect ).toHaveBeenCalledWith( '/plugins?s=contact+form' );
		redirect.mockRestore();
	} );

	test( 'redirects the server permanently and keeps the locale', () => {
		const res = { redirect: vi.fn() };

		redirectSearchToQuery( { isServerSide: true, res, params: { lang: 'es', keyword: 'a&b' } } );

		expect( res.redirect ).toHaveBeenCalledWith( 301, '/es/plugins?s=a%26b' );
	} );
} );
