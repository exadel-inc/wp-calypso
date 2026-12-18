# Promo Card

A [`Card` component](../../../../packages/components/src/card) based on [`ActionPanel`](../../action-panel) designed to promote plan features and partnerships.

## Usage

```jsx
import backupImage from 'calypso/assets/images/illustrations/jetpack-backup.svg';
import PromoCard from 'calypso/components/promo-section/promo-card';
import PromoCardCTA from 'calypso/components/promo-section/promo-card/cta';

const PromoCardExample = () => {
	const img = {
		path: backupImage,
		alt: 'Using Props',
	};
	const clicked = () => alert( 'Clicked!' );
	return (
		<PromoCard title="Under-used Feature" image={ img } isPrimary={ false }>
			<p>
				This is a description of the action. It gives a bit more detail and explains what we are
				inviting the user to do.
			</p>
			<PromoCardCTA
				cta={ {
					text: translate( 'Upgrade to Business plan' ),
					action: {
						url: `/checkout/${ siteSlug }/business`,
						onClick: onUpgradeClick,
						selfTarget: true,
					},
				} }
			/>
		</PromoCard>
	);
};
```
