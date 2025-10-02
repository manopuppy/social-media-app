const express = require("express");
const router = express.Router();
const auth = require("../middleware/authMiddleware");
const { getConversationsForUser, getMessagesWith } = require("../controllers/chatController");

router.get("/conversations", auth, getConversationsForUser);
router.get("/messages/:userId", auth, getMessagesWith);

module.exports = router;
