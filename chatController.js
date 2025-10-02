const Message = require("../models/Message");

exports.getConversationsForUser = async (req, res) => {
  try{
    const userId = req.user.id;
    // aggregate basic conversation list (latest message with each distinct participant)
    const messages = await Message.find({ $or: [{ from: userId }, { to: userId }] })
      .sort({ createdAt: -1 })
      .populate("from", "username profilePic")
      .populate("to", "username profilePic")
      .limit(200);
    // build list of unique conversation partners
    const convMap = new Map();
    messages.forEach(m => {
      const other = (m.from._id.toString() === userId) ? m.to : m.from;
      if(!convMap.has(other._id.toString())){
        convMap.set(other._id.toString(), { user: other, lastMessage: m });
      }
    });
    res.json(Array.from(convMap.values()));
  }catch(err){
    console.error(err);
    res.status(500).send("Server error");
  }
};

exports.getMessagesWith = async (req, res) => {
  try{
    const userId = req.user.id;
    const otherId = req.params.userId;
    const msgs = await Message.find({ $or: [{ from: userId, to: otherId }, { from: otherId, to: userId }] })
      .sort({ createdAt: 1 });
    res.json(msgs);
  }catch(err){
    res.status(500).send("Server error");
  }
};
