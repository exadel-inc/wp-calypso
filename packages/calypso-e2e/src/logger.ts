import chalk from 'chalk';

/**
 * Creates a logger that prefixes each message with `scope`, formatted similarly
 * to the pw:api logs.
 *
 * `info` always prints; `debug` prints only when the DEBUG env var is set to
 * anything other than `false`.
 *
 * @param {string} scope Name shown before each message.
 */
export function createLogger( scope: string ) {
	const print = ( message: string ) =>
		console.log( `${ chalk.bold( chalk.magenta( scope ) ) } => ${ message }` );

	return {
		info: print,
		debug: ( message: string ) => {
			const { DEBUG } = process.env;
			if ( DEBUG && DEBUG !== 'false' ) {
				print( message );
			}
		},
	};
}
