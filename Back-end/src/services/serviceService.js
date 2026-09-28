const Service = require("../models/Service");
const TradespersonProfile = require("../models/TradespersonProfile");
const mongoose = require("mongoose");


const createService = async (userId, data) => {

  const profile = await TradespersonProfile.findOne({
    userId,
  });

  if (!profile) {
    const error = new Error("Tradesperson profile not found");
    error.statusCode = 404;
    throw error;
  }


  const service = await Service.create({
    tradespersonId: profile._id,
    title: data.title,
    description: data.description,
    priceType: data.priceType,
    price: data.price,
  });


  return service;
};

const getMyServices = async (userId) => {

  const profile = await TradespersonProfile.findOne({
    userId,
  });


  if (!profile) {
    const error = new Error("Tradesperson profile not found");
    error.statusCode = 404;
    throw error;
  }


  const services = await Service.find({
    tradespersonId: profile._id,
  });


  return services;
};


const updateService = async (userId, serviceId, data) => {
  const profile = await TradespersonProfile.findOne({ userId });

  if (!profile) {
    const error = new Error("Tradesperson profile not found");
    error.statusCode = 404;
    throw error;
  }

  const service = await Service.findOneAndUpdate(
    {
      _id: serviceId,
      tradespersonId: profile._id,
    },
    {
      $set: {
        title: data.title,
        description: data.description,
        priceType: data.priceType,
        price: data.price,
        isActive: data.isActive,
      },
    },
    {
      new: true,
      runValidators: true,
    }
  );

  if (!service) {
    const error = new Error("Service not found");
    error.statusCode = 404;
    throw error;
  }

  return service;
};

const deleteService = async (userId, serviceId) => {
  const profile = await TradespersonProfile.findOne({ userId });

  if (!profile) {
    const error = new Error("Tradesperson profile not found");
    error.statusCode = 404;
    throw error;
  }

  const service = await Service.findOneAndDelete({
    _id: serviceId,
    tradespersonId: profile._id,
  });

  if (!service) {
    const error = new Error("Service not found");
    error.statusCode = 404;
    throw error;
  }

  return service;
};
const getServicesByTradesperson = async (tradespersonId) => {
  if (!mongoose.Types.ObjectId.isValid(tradespersonId)) {
    const error = new Error("Invalid tradesperson ID");
    error.statusCode = 400;
    throw error;
  }

  const services = await Service.find({
    tradespersonId,
    isActive: true,
  });

  return services;
};

module.exports = {
  createService,
  getMyServices,
  updateService,
  deleteService,
  getServicesByTradesperson,
};