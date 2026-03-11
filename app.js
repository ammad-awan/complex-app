const express = require("express")
const session = require("express-session")
const MongoStore = require("connect-mongo")
const flash = require("connect-flash")
const markdown = require("marked")
const app = express()
const sanitizeHTML = require("sanitize-html")
const sharedSession = require('express-socket.io-session')
const apiRouter = require("./api-router")

app.use(express.urlencoded({extended: false}))
app.use(express.json())

app.use('/api', apiRouter)

let sessionOptions = session({
  secret: "Why theee Maskkkkk,,,",
  store: MongoStore.create({ mongoUrl: process.env.CONNECTIONSTRING }),
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 1000 * 60 * 60 * 24, httpOnly: true }
})


app.use(sessionOptions)
app.use(flash())

app.use(function(req, res, next){
  // make our markdown function avalible from within ejs templates
  res.locals.filterUserHTML = function(content) {
    return sanitizeHTML(markdown.parse(content), {allowedTags: ["p", "br", "ul", "ol", "li", "strong", "bold", "i", "em", "h1", "h2","h3", "h4", "h5", "h6" ], allowedAttributes: {}})
  }

  // make all errors and success messages avalible on all templates
  res.locals.errors = req.flash("errors")
  res.locals.success = req.flash("success")
  
  // make current user Id avalible on the req object
  if(req.session.user) {req.visitorId = req.session.user._id} else {req.visitorId = 0}

  // make user session data avalible from within view templates
  res.locals.user = req.session.user
  next()
})

const router = require("./router")

app.use(express.static("public"))

app.set("views", "views")
app.set("view engine", "ejs")

app.use("/", router)

const server = require('http').createServer(app)
const io = require('socket.io')(server)

io.use(sharedSession(sessionOptions, { autoSave: true }))

io.on('connection', function (socket) {
  if (socket.handshake.session && socket.handshake.session.user) {
    let user = socket.handshake.session.user

    socket.emit('welcome', { username: user.username, avatar: user.avatar })

    socket.on('chatMessageFromBrowser', function (data) {
      console.log('Message received from browser:', data)
      socket.broadcast.emit('chatMessageFromServer', {
        message: sanitizeHTML(data.message, {allowedAttributes: {}, allowedTags: []}),
        username: user.username,
        avatar: user.avatar
      })
    })
  }
})

module.exports = server