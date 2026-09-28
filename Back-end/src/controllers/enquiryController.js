const {
  createEnquiry,
  getReceivedEnquiries,
  sendQuote,
  getMyEnquiries,
  acceptQuote,
  completeEnquiry,
  cancelEnquiry,
  getEnquiryById,
  declineEnquiry,
  deleteEnquiry,
} = require("../services/enquiryService");

const create = async (req, res) => {
  try {
    const enquiry = await createEnquiry(req.user.id, req.body);

    res.status(201).json({
      success: true,
      data: enquiry,
      message: "Enquiry created successfully",
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      data: null,
      message: error.message,
    });
  }
};

const getReceived = async (req, res) => {
  try {
    const enquiries = await getReceivedEnquiries(req.user.id);

    res.status(200).json({
      success: true,
      data: enquiries,
      message: "Received enquiries retrieved successfully",
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      data: null,
      message: error.message,
    });
  }
};

const quote = async (req, res) => {
  try {
    const enquiry = await sendQuote(req.user.id, req.params.id, req.body);

    res.status(200).json({
      success: true,
      data: enquiry,
      message: "Quote sent successfully",
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      data: null,
      message: error.message,
    });
  }
};


const getMine = async (req, res) => {
  try {
    const enquiries = await getMyEnquiries(req.user.id);

    res.status(200).json({
      success: true,
      data: enquiries,
      message: "My enquiries retrieved successfully",
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      data: null,
      message: error.message,
    });
  }
};

const accept = async (req, res) => {
  try {
    const enquiry = await acceptQuote(
      req.user.id,
      req.params.id
    );

    res.status(200).json({
      success: true,
      data: enquiry,
      message: "Quote accepted successfully",
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      data: null,
      message: error.message,
    });
  }
};

const complete = async (req, res) => {
  try {
    const enquiry = await completeEnquiry(
      req.user.id,
      req.params.id
    );

    res.status(200).json({
      success: true,
      data: enquiry,
      message: "Enquiry completed successfully",
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      data: null,
      message: error.message,
    });
  }
};

const cancelCustomerEnquiry = async (req, res, next) => {
  try {
    const enquiry = await cancelEnquiry(
      req.user.id,
      req.params.id
    );

    res.status(200).json({
      success: true,
      data: enquiry,
      message: "Enquiry cancelled successfully",
    });
  } catch (error) {
    next(error);
  }
};

const getById = async (req, res, next) => {
  try {
    const enquiry = await getEnquiryById(
      req.user.id,
      req.params.id
    );

    res.status(200).json({
      success: true,
      data: enquiry,
      message: "Enquiry fetched successfully",
    });

  } catch (error) {
    next(error);
  }
};

const decline = async (req, res) => {
  try {
    const enquiry = await declineEnquiry(
      req.user.id,
      req.params.id
    );

    res.status(200).json({
      success: true,
      data: enquiry,
      message: "Enquiry declined successfully",
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      data: null,
      message: error.message,
    });
  }
};

const deleteCustomerEnquiry = async (req, res) => {
  try {
    await deleteEnquiry(req.user.id, req.params.id);

    res.status(200).json({
      success: true,
      data: null,
      message: "Enquiry deleted successfully",
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      data: null,
      message: error.message,
    });
  }
};

module.exports = {
  create,
  getReceived,
  quote,
  getMine,
  accept,
  complete,
  cancelCustomerEnquiry,
  getById,
  decline,
  deleteCustomerEnquiry,
};
