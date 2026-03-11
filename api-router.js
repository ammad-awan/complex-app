const {Router} = require("express")
const userController = require("./controller/userControllers")

const apiRoutes = Router()

apiRoutes.post('/login', userController.apiLogin)

module.exports = apiRoutes