import { createHerbAPI } from '@src'
import { TestController } from '@spec/data'

test('API Creation', () => {
	function create() {
		createHerbAPI({ routes: [TestController] })
	}

	expect(create).not.toThrow()

	expect(create).toBeDefined()
})
