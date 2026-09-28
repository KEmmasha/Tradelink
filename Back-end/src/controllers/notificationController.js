const {
  getMyNotifications,
  markAsRead,
  markAllAsRead,
} = require("../services/notificationService");

const fetchMyNotifications = async (req, res, next) => {
  try {
    const notifications = await getMyNotifications(req.user.id);

    res.status(200).json({
      success: true,
      data: notifications,
      message: "Notifications retrieved successfully",
    });
  } catch (error) {
    next(error);
  }
};

const readNotification = async (req, res, next) => {
  try {
    const notification = await markAsRead(
      req.user.id,
      req.params.id
    );

    res.status(200).json({
      success: true,
      data: notification,
      message: "Notification marked as read",
    });
  } catch (error) {
    next(error);
  }
};

const readAllNotifications = async (req, res, next) => {
  try {
    await markAllAsRead(req.user.id);

    res.status(200).json({
      success: true,
      data: null,
      message: "All notifications marked as read",
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  fetchMyNotifications,
  readNotification,
  readAllNotifications,
};