const userModel = require("../models/userModel.js");
const messageModel = require("../models/messageModel.js");
const bcrypt = require("bcrypt");

//! Register
const registerController = async (req, res) => {
  try {
    const { name, email, password, image } = req.body;
    // validation
    if (!name || !email || !password) {
      return res.status(500).send({
        success: false,
        message: "Please Provide All Fields",
      });
    }

    // check existing user
    const existingUser = await userModel.findOne({ email });
    if (existingUser) {
      return res.status(500).send({
        success: false,
        message: "Email already taken",
      });
    }

    // create user
    const user = await userModel.create({
      name,
      email,
      password,
      image,
    });

    res.status(201).send({
      success: true,
      message: "Registration Success, please login",
      user,
    });
  } catch (error) {
    console.log(error);
    res.status(500).send({
      success: false,
      message: "Error In Register User",
      error,
    });
  }
};

//! Login
const loginController = async (req, res) => {
  try {
    const { email, password } = req.body;
    // validation
    if (!email || !password) {
      return res.status(500).send({
        success: false,
        message: "Please Add Email OR Password",
      });
    }

    // check user
    const user = await userModel.findOne({ email });
    if (!user) {
      return res.status(404).send({
        success: false,
        message: "User Not Found",
      });
    }

    // check password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(500).send({
        success: false,
        message: "Invalid credentials",
      });
    }

    // token
    const token = user.generateToken();

    res.status(200).send({
      success: true,
      message: "Login Successfully",
      user,
      token,
    });
  } catch (error) {
    console.log(error);
    res.status(500).send({
      success: false,
      message: "Error In Login Api",
      error,
    });
  }
};

//! Get All Users
const getAllUsersController = async (req, res) => {
  try {
    const loggedInUserId = req.params.userId;

    // find all users except the logged-in user
    const users = await userModel.find({ _id: { $ne: loggedInUserId } });
    res.status(200).json({
      success: true,
      message: "Users retrieved successfully",
      users,
    });
  } catch (error) {
    console.error("Error retrieving users:", error);
    res.status(500).json({
      success: false,
      message: "Error retrieving users",
      error: error.message,
    });
  }
};

//! Friend Request
const friendReqController = async (req, res) => {
  const { currentUserId, selectedUserId } = req.body;
  try {
    // update the recipient's friendRequests array
    await userModel.findByIdAndUpdate(selectedUserId, {
      $push: { friendRequests: currentUserId },
    });

    // update the sender's sentFriendRequests array
    await userModel.findByIdAndUpdate(currentUserId, {
      $push: { sentFriendRequests: selectedUserId },
    });

    res.sendStatus(200);
  } catch (error) {
    console.log(error);
    res.sendStatus(500);
  }
};

//! Show All Friend Request
const allFriendReqController = async (req, res) => {
  try {
    const { userId } = req.params;

    // fetch the user document based on the User id
    const user = await userModel
      .findById(userId)
      .populate("friendRequests", "name email image")
      .lean();

    const friendRequests = user.friendRequests;
    res.json(friendRequests);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

//! Accept Friend Request
const acceptFriendReqController = async (req, res) => {
  try {
    const { senderId, recepientId } = req.body;

    // retrieve the documents of sender and the recipient
    const sender = await userModel.findById(senderId);
    const recepient = await userModel.findById(recepientId);

    sender.friends.push(recepientId);
    recepient.friends.push(senderId);

    // remove from friendRequests of recipient
    recepient.friendRequests = recepient.friendRequests.filter(
      (request) => request.toString() !== senderId.toString()
    );

    // remove from sentFriendRequests of sender
    sender.sentFriendRequests = sender.sentFriendRequests.filter(
      (request) => request.toString() !== recepientId.toString()
    );

    await sender.save();
    await recepient.save();

    res.status(200).json({ message: "Friend Request accepted successfully" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

//! Get All Friends of User
const getAllFriendsController = async (req, res) => {
  try {
    const { userId } = req.params;
    const user = await userModel
      .findById(userId)
      .populate("friends", "name email image");
    const acceptedFriends = user.friends;
    res.json(acceptedFriends);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

//! Messages between Two Users
const messagesOfTwoUsersController = async (req, res) => {
  try {
    const { senderId, recepientId } = req.params;

    const messages = await messageModel
      .find({
        $or: [
          { senderId: senderId, recepientId: recepientId },
          { senderId: recepientId, recepientId: senderId },
        ],
      })
      .populate("senderId", "_id name");

    res.json(messages);
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

//! Post Message
const postMessageController = async (req, res) => {
  try {
    const { senderId, recepientId, messageType, messageText } = req.body;
    const newMessage = new messageModel({
      senderId,
      recepientId,
      messageType,
      message: messageText,
      timestamp: new Date(),
      imageUrl: messageType === "image" ? req.file?.path || null : null,
    });

    await newMessage.save();
    res.status(200).json({ message: "Message sent Successfully" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

//! Delete Chat Messages
const deleteChatMessagesController = async (req, res) => {
  try {
    const { messages } = req.body;

    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ message: "Invalid request body!" });
    }

    await messageModel.deleteMany({ _id: { $in: messages } });

    res.json({ message: "Messages deleted successfully" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "Internal Server" });
  }
};

//! Get User Details
const userDetailsController = async (req, res) => {
  try {
    const { userId } = req.params;

    // fetch the user data from the user ID
    const recepient = await userModel.findById(userId);

    res.json(recepient);
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

//! Sent Friend Request Button
const sendFriendReqButtonController = async (req, res) => {
  try {
    const { userId } = req.params;
    const user = await userModel
      .findById(userId)
      .populate("sentFriendRequests", "name email image")
      .lean();

    const sentFriendRequests = user.sentFriendRequests;

    res.json(sentFriendRequests);
  } catch (error) {
    console.log("error", error);
    res.status(500).json({ error: "Internal Server" });
  }
};

//! Show Friends
const showFriendsController = async (req, res) => {
  try {
    const { userId } = req.params;

    userModel
      .findById(userId)
      .populate("friends")
      .then((user) => {
        if (!user) {
          return res.status(404).json({ message: "User not found" });
        }
        const friendIds = user.friends.map((friend) => friend._id);
        res.status(200).json(friendIds);
      });
  } catch (error) {
    console.log("error", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

module.exports = {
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
};
