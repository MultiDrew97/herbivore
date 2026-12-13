import { TestController } from '@spec/data'
import { DEFAULT_PORT, INJ_URL } from '@spec/constants'
import { createHerbAPI } from '@src/index'
import { createServer, type Server } from 'http'
import { type TestProject } from 'vitest/node'

export default function setup(proj: TestProject) {
	let server: Server | null = null
	const port: number = Number(process.env.PORT ?? DEFAULT_PORT)

	const api = createHerbAPI({
		routes: [TestController],
	})

	server = createServer(api)
		.on('close', () => {
			console.info('Test server has been closed')
			// Clear the injections
			proj.provide(INJ_URL, undefined)
		})
		.listen(port, () => {
			console.info(`Test server listening on port ${port}`)

			// Provide the test server info to the project
			proj.provide(INJ_URL, `http://localhost:${port}/api`)
		})

	return () => {
		if (server) {
			server.close((err) => {
				if (err) {
					console.error(err.message)
					return
				}
				server = null
			})
		}
	}
}
