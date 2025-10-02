const Post = require("../models/Post");
exports.createPost = async (req, res) => {
  try{
    const { text } = req.body;
    const newPost = new Post({ author: req.user.id, text });
    await newPost.save();
    res.json(newPost);
  }catch(err){
    res.status(500).send("Server error");
  }
};
exports.getFeed = async (req, res) => {
  try{
    const posts = await Post.find().populate("author", "username profilePic").sort({ createdAt: -1 }).limit(50);
    res.json(posts);
  }catch(err){
    res.status(500).send("Server error");
  }
};
