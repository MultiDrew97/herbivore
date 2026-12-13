import { AuthenticationError, AuthorizationError, CustomError } from '@herbivore/core/utils/errors'
import { registerController } from '@src/routes'
import { OptionsJson, OptionsUrlencoded } from 'body-parser'
import express, { ErrorRequestHandler, Express, json, RequestHandler, urlencoded } from 'express'
import helmet, { HelmetOptions } from 'helmet'
import { constants } from 'http2'
import { merge } from 'lodash'
import { join } from 'path'

export class ConfigError extends CustomError {}

/** The type of classes that can be used as a controller for the API backend */
export type ControllerClass = InstanceType<any>

/** The type of function that can be a route handler */
// export type ExpressRouteHandler = RequestHandler
/** The type of function that can be an error handler */
// export type ErrorHandlerMiddleware = (err: any, req: Request, res: Response, next: NextFunction) => void | Promise<void>
// export type RouteParamHandler = (
// 	req: Request,
// 	res: Response,
// 	next: NextFunction,
// 	param: string,
// 	paramName: string
// ) => void | Promise<void>

/** The type of function that can be an authentication handler */
export type AuthenticationMiddleware = RequestHandler
/** The type of function that can be a not found handler */
export type NotFoundMiddleware = RequestHandler

/**
 * The config for creating a new API instance
 */
export type HerbAPIConfig = {
	/**
	 * The base of the API.
	 *
	 * @default /api
	 */
	root: string
	/**
	 * Whether to have JSON parsing in the API.
	 * @default true
	 */
	json: boolean
	/** The config to use for the JSON parsing */
	jsonConfig: OptionsJson
	/**
	 * Whether to not output any logs from the framework.
	 *
	 * @default false
	 */
	verbose: boolean
	/**
	 * Whether to use URL Encoding for the API.
	 *
	 * @default true
	 */
	urlEncoding: boolean
	/** The config to use for the URL Encoding */
	urlEncodingConfig?: Partial<OptionsUrlencoded>
	/** The config to use for the helmet security package */
	helmetConfig?: Partial<HelmetOptions>
	/** The type of authentication to use for the API. Default value is undefined to make API accessible without authentication */
	authenticator?: AuthenticationMiddleware
	/** The handler for when an endpoint can't be found */
	notFoundHandler: NotFoundMiddleware
	/** The handler for when an error occurs within the API */
	errorHandler: ErrorRequestHandler
	/** The endpoints to use with the API */
	routes?: Array<ControllerClass>
	/** Any handlers desired to be ran before any routes are hit */
	preRouteMiddleware?: Array<RequestHandler>
	/** Any handlers desired to be ran after any routes are hit */
	postRouteMiddleware?: Array<RequestHandler>
}

const DEFAULT_HELMET_CONFIG: HelmetOptions = Object.freeze<HelmetOptions>({
	hidePoweredBy: true,
})
const DEFAULT_JSON_CONFIG: OptionsJson = Object.freeze<OptionsJson>({})
const DEFAULT_URL_ENCONDING_CONFIG: OptionsUrlencoded = Object.freeze<OptionsUrlencoded>({
	extended: true,
})
const DEFAULT_API_CONFIG: HerbAPIConfig = Object.freeze<HerbAPIConfig>({
	root: '/api',
	helmetConfig: DEFAULT_HELMET_CONFIG,
	json: true,
	jsonConfig: DEFAULT_JSON_CONFIG,
	verbose: false,
	urlEncoding: true,
	urlEncodingConfig: DEFAULT_URL_ENCONDING_CONFIG,
	notFoundHandler: (_, res) => {
		res.status(constants.HTTP_STATUS_NOT_FOUND).json(
			createErrorResponse(constants.HTTP_STATUS_NOT_FOUND, 'Not sure where that is, brother ☹️')
		)
	},
	errorHandler: (err, _req, res, _next) => {
		let msg
		let code = constants.HTTP_STATUS_INTERNAL_SERVER_ERROR

		switch (true) {
			case err instanceof AuthenticationError:
			case err instanceof AuthorizationError:
				code = constants.HTTP_STATUS_UNAUTHORIZED
				break
			default:
				msg = 'Unknown error occured'
		}

		res.status(code).json(createErrorResponse(code, msg ?? err.message))
	},
})

/**
 * Create a new express based API app using a provided configuration.
 *
 * The provided config will be deeply merged with the default config of the package
 *
 *
 *
 * @param cfg The config for the API
 * @returns The express app created from the provided config
 *
 * @see {@link HerbAPIConfig}
 *x
 * @throws ConfigError
 */
export function createHerbAPI(cfg: Partial<HerbAPIConfig>): Express {
	const api: Express = express()
	const config: HerbAPIConfig = { ...DEFAULT_API_CONFIG }

	/*
	TODO: Scalability

	Update so that the provided config is deeply copied to overwrite any values that are not undefined in the provided config

	- Use lodash?
	- Use Pure ts?
	*/
	merge(config, cfg)

	api.use(helmet(config.helmetConfig))

	if (config.json) api.use(json(config.jsonConfig))

	if (config.urlEncoding) api.use(urlencoded(config.urlEncodingConfig))

	if (config.authenticator) api.use(config.authenticator)

	config.preRouteMiddleware?.forEach((pre) => api.use(pre))

	config.routes?.forEach((r) => {
		const { path: pfx, router: rtr } = registerController(r)
		api.use(join(config.root!, pfx), rtr)
	})
	// if (config.routes && config.routes.length > 0)
	// 	RegisterControllers(...config.routes).forEach(({ path: pfx, router: rtr }) =>
	// 		api.use(join(config.root!, pfx), rtr)
	// 	)

	config.postRouteMiddleware?.forEach((post) => api.use(post))

	if (config.notFoundHandler) api.use(config.notFoundHandler)

	if (config.errorHandler) api.use(config.errorHandler)

	return api
}

export type SuccessResponse<D = unknown> = { success: true; data?: D }
export type ErrorResponse = { success: false; code: number; errorMessage: string }
export type HerbResBody<D = unknown> = SuccessResponse<D> | ErrorResponse

export function createSuccessResponse<D = any>(data?: D): SuccessResponse<D> {
	return {
		success: true,
		data,
	} as const as SuccessResponse<D>
}

export function createErrorResponse(code: number, message: string): ErrorResponse {
	return {
		success: false,
		code,
		errorMessage: message,
	} as const as ErrorResponse
}
