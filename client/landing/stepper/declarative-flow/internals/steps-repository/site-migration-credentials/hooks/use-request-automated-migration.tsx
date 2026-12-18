import { shareSiteMigrationAccess } from '@automattic/api-core';
import { useLocale } from '@automattic/i18n-utils';
import { useMutation } from '@tanstack/react-query';
import { ApiError, CredentialsFormData } from '../types';

interface AutomatedMigrationAPIResponse {
	success: boolean;
}

export const useRequestAutomatedMigration = (
	siteId?: number | string | null,
	siteSlug?: string | null
) => {
	const locale = useLocale();
	return useMutation< AutomatedMigrationAPIResponse, ApiError, CredentialsFormData >( {
		mutationFn: ( {
			from_url,
			username,
			password,
			notes,
			migrationType,
			backupFileLocation,
			bypassVerification,
		} ) => {
			if ( ! siteId || ! siteSlug ) {
				throw new Error( 'Site ID and slug are required' );
			}

			return shareSiteMigrationAccess(
				siteId,
				siteSlug,
				locale,
				migrationType === 'credentials'
					? {
							migration_type: migrationType,
							from_url,
							username,
							password,
							notes,
							bypass_verification: bypassVerification,
						}
					: { migration_type: migrationType, from_url: backupFileLocation, notes }
			);
		},
	} );
};
