const Notification = require("../models/Notification");

const createNotification = async ({
  userId,
  type,
  title,
  message,
  relatedId,
}) => {
  return await Notification.create({
    userId,
    type,
    title,
    message,
    relatedId,
  });
};

const getMyNotifications = async (userId) => {
  return await Notification.find({ userId })
    .sort({ createdAt: -1 });
};

const markAsRead = async (userId, notificationId) => {
  const notification = await Notification.findOneAndUpdate(
    {
      _id: notificationId,
      userId,
    },
    {
      read: true,
    },
    {
      new: true,
    }
  );

  if (!notification) {
    const error = new Error("Notification not found");
    error.statusCode = 404;
    throw error;
  }

  return notification;
};

const markAllAsRead = async (userId) => {
  await Notification.updateMany(
    {
      userId,
      read: false,
    },
    {
      read: true,
    }
  );

  return true;
};

module.exports = {
  createNotification,
  getMyNotifications,
  markAsRead,
  markAllAsRead,
};