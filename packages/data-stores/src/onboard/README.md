# Onboard store

This store holds the choices a user makes while going through the onboarding (signup) flows, such as the site title, goals, intent, selected design, domain and plan. Most of this state is persisted, so it survives page reloads during a flow.

The onboard store depends on the site store. Register the site store before using it.

## Usage

Register the onboard store:

```js
import { Onboard } from '@automattic/data-stores';

const ONBOARD_STORE = Onboard.register();
```

Read and update onboarding state:

```js
import { useDispatch, useSelect } from '@wordpress/data';

function MyComponent() {
	const siteTitle = useSelect( ( select ) => select( ONBOARD_STORE ).getSelectedSiteTitle() );
	const { setSiteTitle } = useDispatch( ONBOARD_STORE );
	// …snip
}
```

Clear the onboarding state, for example when a flow is finished:

```js
const { resetOnboardStore } = useDispatch( ONBOARD_STORE );

resetOnboardStore();
```

In TypeScript, use the exported `OnboardSelect` type to type the `select` callback:

```ts
import type { OnboardSelect } from '@automattic/data-stores';

const goals = useSelect(
	( select ) => ( select( ONBOARD_STORE ) as OnboardSelect ).getGoals(),
	[]
);
```
