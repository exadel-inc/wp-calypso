import { ROLES_LIST } from '../constants';

describe( 'ROLES_LIST', () => {
	test.each( [
		'administrator',
		'editor',
		'author',
		'contributor',
		'follower',
		'subscriber',
		'shop_manager',
		'customer',
	] )( 'has a description for the %s role', ( role ) => {
		expect( ROLES_LIST[ role ].getDescription() ).toEqual( expect.any( String ) );
	} );
} );
