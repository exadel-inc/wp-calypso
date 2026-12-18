import getEditorUrl from 'calypso/state/selectors/get-editor-url';
import getSiteFrontPage from 'calypso/state/sites/selectors/get-site-front-page';
import { AppState } from 'calypso/types';

/**
 * Gets the editor URL for the current site's home page
 * @param {Object} state  Global state tree
 * @param {Object} siteId Site ID
 * @returns {(boolean|string)} false if there is no homepage set, the editor URL if there is one
 */
export default function getFrontPageEditorUrl( state: AppState, siteId: number ): false | string {
	const frontPageId = getSiteFrontPage( state, siteId );
	// this will be zero if no homepage is set
	if ( 0 === frontPageId ) {
		return false;
	}

	return getEditorUrl( state, siteId, frontPageId, 'page' );
}
