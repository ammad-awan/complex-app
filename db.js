const dotenv = require("dotenv")
dotenv.config()
const { MongoClient } = require("mongodb")

const client = new MongoClient(process.env.CONNECTIONSTRING)

client.connect(function(err){
 module.exports = client
    console.log("Connected to MongoDB successfully")
 const app = require("./app")
 app.listen(process.env.PORT , function(){
    console.log("Server is running on port 3000")
 })
})
