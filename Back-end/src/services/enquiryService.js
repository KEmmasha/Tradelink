const Enquiry = require("../models/Enquiry");
const TradespersonProfile = require("../models/TradespersonProfile");
const Service = require("../models/Service");
const { createNotification } = require("./notificationService");

const createEnquiry = async (userId, data) => {
  const profile = await TradespersonProfile.findById(data.tradespersonId);

  if (!profile) {
    const error = new Error("Tradesperson not found");
    error.statusCode = 404;
    throw error;
  }

  if (data.serviceId) {
    const service = await Service.findOne({
      _id: data.serviceId,
      tradespersonId: profile._id,
      isActive: true,
    });

    if (!service) {
      const error = new Error("Service not found or inactive");
      error.statusCode = 404;
      throw error;
    }
  }

  const enquiry = await Enquiry.create({
    customerId: userId,
    tradespersonId: profile._id,
    serviceId: data.serviceId,
    message: data.message,
    preferredDate: data.preferredDate,
  });

  await createNotification({
    userId: profile.userId,
    type: "new_enquiry",
    title: "New enquiry received",
    message: "You have received a new customer enquiry.",
    relatedId: enquiry._id,
  });

  return enquiry;
};

const getReceivedEnquiries = async (userId) => {
  const profile = await TradespersonProfile.findOne({ userId });

  if (!profile) {
    const error = new Error("Tradesperson profile not found");
    error.statusCode = 404;
    throw error;
  }

  const enquiries = await Enquiry.find({
    tradespersonId: profile._id,
  })
    .populate("customerId", "fullName email phone")
    .populate("serviceId", "title priceType price")
    .sort({ createdAt: -1 });

  return enquiries;
};

const sendQuote = async (userId, enquiryId, data) => {
  const profile = await TradespersonProfile.findOne({ userId });

  if (!profile) {
    const error = new Error("Tradesperson profile not found");
    error.statusCode = 404;
    throw error;
  }

  const enquiry = await Enquiry.findOne({
    _id: enquiryId,
    tradespersonId: profile._id,
  });

  if (!enquiry) {
    const error = new Error("Enquiry not found");
    error.statusCode = 404;
    throw error;
  }

  if (enquiry.status !== "pending") {
    const error = new Error("Only pending enquiries can be quoted");
    error.statusCode = 400;
    throw error;
  }

  enquiry.status = "quoted";
  enquiry.quoteAmount = data.quoteAmount;
  enquiry.quoteMessage = data.quoteMessage;

  await enquiry.save();

  await createNotification({
    userId: enquiry.customerId,
    type: "quote_received",
    title: "New quote received",
    message: "A tradesperson has sent you a quote for your enquiry.",
    relatedId: enquiry._id,
  });

  return enquiry;
};

const getMyEnquiries = async (userId) => {
  const enquiries = await Enquiry.find({
    customerId: userId,
  })
    .populate("tradespersonId", "businessName address")
    .populate("serviceId", "title priceType price")
    .sort({ createdAt: -1 });

  return enquiries;
};

const acceptQuote = async (userId, enquiryId) => {
  const enquiry = await Enquiry.findOne({
    _id: enquiryId,
    customerId: userId,
  });

  if (!enquiry) {
    const error = new Error("Enquiry not found");
    error.statusCode = 404;
    throw error;
  }

  if (enquiry.status !== "quoted") {
    const error = new Error("Only quoted enquiries can be accepted");
    error.statusCode = 400;
    throw error;
  }

  enquiry.status = "accepted";

  await enquiry.save();

  const profile = await TradespersonProfile.findById(
    enquiry.tradespersonId
  );

  if (profile) {
    await createNotification({
      userId: profile.userId,
      type: "quote_accepted",
      title: "Quote accepted",
      message: "A customer has accepted your quote.",
      relatedId: enquiry._id,
    });
  }

  return enquiry;
};

const cancelEnquiry = async (userId, enquiryId) => {
  const enquiry = await Enquiry.findOne({
    _id: enquiryId,
    customerId: userId,
  });

  if (!enquiry) {
    const error = new Error("Enquiry not found");
    error.statusCode = 404;
    throw error;
  }

  if (["completed", "cancelled"].includes(enquiry.status)) {
    const error = new Error("This enquiry cannot be cancelled");
    error.statusCode = 400;
    throw error;
  }

  enquiry.status = "cancelled";

  await enquiry.save();

  return enquiry;
};

const completeEnquiry = async (userId, enquiryId) => {
  const profile = await TradespersonProfile.findOne({ userId });

  if (!profile) {
    const error = new Error("Tradesperson profile not found");
    error.statusCode = 404;
    throw error;
  }

  const enquiry = await Enquiry.findOne({
    _id: enquiryId,
    tradespersonId: profile._id,
  });

  if (!enquiry) {
    const error = new Error("Enquiry not found");
    error.statusCode = 404;
    throw error;
  }

  if (enquiry.status !== "accepted") {
    const error = new Error("Only accepted enquiries can be completed");
    error.statusCode = 400;
    throw error;
  }

  enquiry.status = "completed";

  await enquiry.save();

  await createNotification({
    userId: enquiry.customerId,
    type: "enquiry_completed",
    title: "Job completed",
    message: "Your tradesperson has marked the enquiry as completed.",
    relatedId: enquiry._id,
  });

  await createNotification({
  userId: enquiry.customerId,
  type: "review_reminder",
  title: "Leave a review",
  message: "Your job is complete. Share your experience by leaving a review.",
  relatedId: enquiry._id,
});

  return enquiry;
};

const getEnquiryById = async (userId, enquiryId) => {
  const enquiry = await Enquiry.findOne({
    _id: enquiryId,
    customerId: userId,
  })
    .populate("tradespersonId", "businessName address")
    .populate("serviceId", "title priceType price");

  if (!enquiry) {
    const error = new Error("Enquiry not found");
    error.statusCode = 404;
    throw error;
  }

  return enquiry;
};

const declineEnquiry = async (userId, enquiryId) => {
  const profile = await TradespersonProfile.findOne({ userId });

  if (!profile) {
    const error = new Error("Tradesperson profile not found");
    error.statusCode = 404;
    throw error;
  }

  const enquiry = await Enquiry.findOne({
    _id: enquiryId,
    tradespersonId: profile._id,
  });

  if (!enquiry) {
    const error = new Error("Enquiry not found");
    error.statusCode = 404;
    throw error;
  }

  if (enquiry.status !== "pending") {
    const error = new Error("Only pending enquiries can be declined");
    error.statusCode = 400;
    throw error;
  }

  enquiry.status = "cancelled";

  await enquiry.save();

  await createNotification({
    userId: enquiry.customerId,
    type: "enquiry_cancelled",
    title: "Enquiry declined",
    message: "The tradesperson has declined your enquiry.",
    relatedId: enquiry._id,
  });

  return enquiry;
};

const deleteEnquiry = async (userId, enquiryId) => {
  const enquiry = await Enquiry.findOne({
    _id: enquiryId,
    customerId: userId,
  });

  if (!enquiry) {
    const error = new Error("Enquiry not found");
    error.statusCode = 404;
    throw error;
  }

  if (!["pending", "cancelled"].includes(enquiry.status)) {
    const error = new Error(
      "Only pending or cancelled enquiries can be deleted"
    );
    error.statusCode = 400;
    throw error;
  }

  await enquiry.deleteOne();

  return { deleted: true };
};

module.exports = {
  createEnquiry,
  getReceivedEnquiries,
  sendQuote,
  getMyEnquiries,
  getEnquiryById,
  acceptQuote,
  cancelEnquiry,
  completeEnquiry,
  declineEnquiry,
  deleteEnquiry,
};