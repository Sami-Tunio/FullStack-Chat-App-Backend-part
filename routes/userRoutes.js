const express = require("express");
const {
  registerController,
  loginController,
  getAllUsersController,
  friendReqController,
  allFriendReqController,
  acceptFriendReqController,
  getAllFriendsController,
  postMessageController,
  userDetailsController,
  messagesOfTwoUsersController,
  deleteChatMessagesController,
  sendFriendReqButtonController,
  showFriendsController,
} = require("../controllers/userController.js");

const multer = require("multer");

// Configure multer for handling file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "files/"); // Specify the desired destination folder
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + "-" + file.originalname);
  },
});

const upload = multer({ storage: storage });

//router object
const router = express.Router();

// routes
// register
router.post("/register", registerController);

// login
router.post("/login", loginController);

// get all users
router.get("/:userId", getAllUsersController);

// friend request
router.post("/friend-request", friendReqController);

// show all friend request
router.get("/friend-request/:userId", allFriendReqController);

// accept friend request
router.post("/friend-request/accept", acceptFriendReqController);

// get all friend of user
router.get("/accepted-friends/:userId", getAllFriendsController);


// fetch messages between two users
router.get("/messages/:senderId/:recepientId", messagesOfTwoUsersController);

// post messages
router.post('/messages', upload.single("imageFile"), postMessageController );

// delete chat messages
router.post("/deleteMessages", deleteChatMessagesController);

// get user details
router.get("/users/:userId", userDetailsController);



// friend request sent button
router.get("/friend-requests/sent/:userId", sendFriendReqButtonController);

// show friends 
router.get("/friends/:userId", showFriendsController);

//export
module.exports = router;
