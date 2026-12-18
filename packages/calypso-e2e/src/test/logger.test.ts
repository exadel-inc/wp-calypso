import { afterEach, describe, expect, test, vi } from 'vitest';
import { createLogger } from '../logger';

describe( 'createLogger', function () {
	afterEach( function () {
		vi.unstubAllEnvs();
		vi.restoreAllMocks();
	} );

	test( 'info prints the message prefixed with the scope', function () {
		const log = vi.spyOn( console, 'log' ).mockImplementation( () => undefined );

		createLogger( 'scope' ).info( 'hello' );

		expect( log ).toHaveBeenCalledTimes( 1 );
		expect( log.mock.calls[ 0 ][ 0 ] ).toMatch( /scope.* => hello$/ );
	} );

	test.each( [ undefined, '', 'false' ] )( 'debug is silent when DEBUG is %j', function ( value ) {
		vi.stubEnv( 'DEBUG', value );
		const log = vi.spyOn( console, 'log' ).mockImplementation( () => undefined );

		createLogger( 'scope' ).debug( 'hello' );

		expect( log ).not.toHaveBeenCalled();
	} );

	test( 'debug prints when DEBUG is set', function () {
		vi.stubEnv( 'DEBUG', 'pw:api' );
		const log = vi.spyOn( console, 'log' ).mockImplementation( () => undefined );

		createLogger( 'scope' ).debug( 'hello' );

		expect( log.mock.calls[ 0 ][ 0 ] ).toMatch( /scope.* => hello$/ );
	} );
} );
