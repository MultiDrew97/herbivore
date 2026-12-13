import { Controller, ControllerOptions, Route } from '@src/routes'
import { type Request, type Response, type NextFunction } from 'express'
import { constants } from 'node:http2'

@Controller('/another')
export class AnotherController {
	@Route('get', '/end')
	getTest(_req: Request, res: Response, _next: NextFunction) {
		res.sendStatus(constants.HTTP_STATUS_OK)
	}
}

export const prefix: string = '/test'
function preRouteRunner(req: Request, res: Response, next: NextFunction) {
	console.warn('Provided Query Values: ', req.query.test)
	if (req.query.test == 'pre') {
		console.warn('Test terminating early')
		res.status(constants.HTTP_STATUS_ACCEPTED).json({
			message: 'Terminated early for test purposes',
		})
		// next(new Error('Pre routed instructed to term early'))
		return
	}
	next()
}

export const opts: ControllerOptions = {
	preRoute: [preRouteRunner],
	children: [{ path: '/child', controller: AnotherController }, AnotherController],
}

@Controller(prefix, opts)
export class TestController {
	name: string = 'Test'

	@Route('param', 'value')
	parseNameParam(req: Request, res: Response, next: NextFunction, value: string, _name: string) {
		console.debug('Parsing name param: ', req.params.name)
		if (req.query.test == 'param') {
			console.warn('Test terminating early in param handler')
			res.status(constants.HTTP_STATUS_ACCEPTED).json({
				message: `Terminating early for ${value}`,
			})
			return
		}

		next()
	}

	@Route('get', '/')
	getClassName(_: Request, res: Response, next: NextFunction) {
		console.log('Get Name: ', this.name)
		res.json({
			message: `Hello, ${this.name}!`,
		})
	}

	@Route('get', '/:value')
	getSpecialName(req: Request, res: Response, next: NextFunction) {
		console.log('Get Param Name: ', req.params.value)
		res.json({
			message: `Hello, ${req.params.value}!`,
		})
	}

	@Route('post', '/')
	setName(req: Request, res: Response, next: NextFunction) {
		console.log('Posting Name: ', req.body.name)
		res.status(constants.HTTP_STATUS_CREATED).json({
			message: `Name ${req.body.name} posted`,
		})
	}

	@Route('delete', '/')
	clearName(_: Request, res: Response, next: NextFunction) {
		this.name = ''
		console.log('Clearing Name: ', this.name)
		res.json({
			message: 'Name cleared!',
		})
	}

	@Route('patch', '/')
	updateName(req: Request, res: Response, next: NextFunction) {
		this.name = req.body.name
		console.log('Updating Name: ', this.name)
		res.json({
			message: `Name updated to ${this.name}`,
		})
	}

	@Route('put', '/')
	putName(req: Request, res: Response, _next: NextFunction) {
		console.log('Putting Name somewhere')
		res.json({
			message: `Name ${req.body.name} has been put somewhere`,
		})
	}
}
