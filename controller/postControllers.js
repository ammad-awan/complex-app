  const Post = require("../models/Post")

exports.viewCreateScreen = function(req, res){
  res.render("create-post")
}

exports.create = function(req, res){
  let post = new Post(req.body, req.session.user._id)
   post.create().then((newId) => {
    // flash message if post successfully created also redirect to newly created post ID
    req.flash("success", "New Post is created successfully")
    req.session.save(()=> {
      res.redirect(`/post/${newId}`)
    })
   }).catch((errors) => {
     errors.forEach((error)=> {
      req.flash("errors", error)
      req.session.save(()=> {
        res.redirect("/create-post")
      })
     })
   })
}

exports.viewSingle = async function(req, res){
  try{
    let post = await Post.findSingleById(req.params.id, req.visitorId)
      res.render("single-post-screen", {post : post})
  }catch{
    res.render("404")
  }
}

exports.viewEditScreen = async function(req, res) {
  try{
    let post = await Post.findSingleById(req.params.id)
    if(post.authorId == req.visitorId) {
      res.render("edit-post", {post: post})
    } else {
      req.flash("errors", "You do not have the permission to perform that action")
      req.session.save(()=> {
        res.redirect("/")
      })
    }  
  } catch {
   res.render("404")
  }
}

exports.edit = function(req, res) {
  let post = new Post(req.body, req.visitorId, req.params.id)
  post.update().then((status)=> {
  // the post was successfully updated in the database
  // or user did have permission, but there were velidation errors 
    if(status == "success") {
      // post waas updated in db
      req.flash("success","Your post is updated successfully")
      req.session.save(function() {
        res.redirect(`/post/${req.params.id}/edit`)
      })
    } else {
  // there were velidation errors to updating post 
     post.errors.forEach(function(error) {
        req.flash("errors", error)
        req.session.save(function() {
          res.redirect(`/post/${req.params.id}/edit`)
        })
      })
    }
  }).catch(()=> {
  // a post with requested id does not exist
  // or if the current visitor is the not owner of the requested post
    req.flash("errors", "You do not have permission to perform that action")
    req.session.save(function(){
      res.redirect("/")
    })
  })
}

exports.delete = function(req, res) {
  Post.delete(req.params.id, req.visitorId).then(()=> {
    req.flash("success", "Post is successfully deleted")
    req.session.save(()=> {
      res.redirect(`/profile/${req.session.user.username}`)
    })
  }).catch(()=> {
    req.flash("errors", "You do not have permission to perform that action")
    req.session.save(()=> {
      res.redirect("/")
    })
})
}

exports.search = function(req, res) {

  Post.search(req.body.searchTerm).then((posts)=> {
   res.json(posts)
  }).catch(()=> {
   res.json([])
  })
}