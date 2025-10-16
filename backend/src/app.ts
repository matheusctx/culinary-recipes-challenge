import express from 'express'
import cors from 'cors'
import morgan from 'morgan'
import { setupSwagger } from './swagger'
import routes from './routes'

export const app = express()

app.use(cors())
app.use(express.json())
app.use(morgan('dev'))

setupSwagger(app);
app.use('/', routes)

