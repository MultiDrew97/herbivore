import { INJ_URL } from '@spec/constants'
import axios, { AxiosError, AxiosResponse, type AxiosRequestConfig } from 'axios'
import { inject } from 'vitest'

const withCredentials = !!process.env.API_USER && !!process.env.API_PASS
export const DEFAULT_REQUEST_OPTIONS: AxiosRequestConfig = {
	withCredentials,
	auth: withCredentials
		? {
				username: process.env.API_USER!,
				password: process.env.API_PASS!,
			}
		: undefined,
	headers: {
		Accept: 'application/json',
	},
}
export const callAPI = vi.defineHelper(async (url: string, cfg?: AxiosRequestConfig): Promise<AxiosResponse> => {
	console.debug(`Calling API at path '${url}'`)

	const config: AxiosRequestConfig = { baseURL: inject(INJ_URL), ...DEFAULT_REQUEST_OPTIONS, ...cfg }
	console.debug(config)
	return await axios(encodeURI(url), config).catch(handleError)
})

/**
 * A handler for dealing with any fetch errors during tests
 * @param err The error being handled
 */
const handleError = vi.defineHelper((err: AxiosError) => {
	console.error(err.message)
	console.error(err.stack)
	throw err
})
