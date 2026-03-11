const express = require("express")
const router = express.Router()

const userController = require("./controller/userControllers")
const postController = require("./controller/postControllers")
const followController = require("./controller/followControllers")

// router for user
router.get("/", userController.home)
router.post("/register", userController.register)
router.post("/login", userController.login)
router.post("/logout", userController.logout)

//profile related rotes
router.get("/profile/:username", userController.ifUserExists, userController.sharedProfileData, userController.profilePostsScreen)
router.get("/profile/:username/followers", userController.ifUserExists, userController.sharedProfileData, userController.profileFollowersScreen)
router.get("/profile/:username/following", userController.ifUserExists, userController.sharedProfileData, userController.profileFollowingScreen)

//router for create posts
router.get("/create-post",userController.mustBeLoggedin, postController.viewCreateScreen)
router.post("/create-post",userController.mustBeLoggedin,postController.create)
router.get("/post/:id", postController.viewSingle)
router.get("/post/:id/edit", userController.mustBeLoggedin, postController.viewEditScreen)
router.post("/post/:id/edit", userController.mustBeLoggedin, postController.edit)
router.post("/post/:id/delete", userController.mustBeLoggedin, postController.delete)
router.post("/search", postController.search)

// Follow related routes
router.post("/addFollow/:username", userController.mustBeLoggedin, followController.addFollow)
router.post("/removeFollow/:username", userController.mustBeLoggedin, followController.removeFollow)


module.exports = router
