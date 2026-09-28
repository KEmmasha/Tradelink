const {
  createService,
  getMyServices,
  updateService,
  deleteService,
  getServicesByTradesperson
} = require("../services/serviceService");

const create = async (req, res) => {

  try {

    const service = await createService(
      req.user.id,
      req.body
    );


    res.status(201).json({
      success: true,
      data: service,
      message: "Service created successfully",
    });


  } catch(error){

    res.status(error.statusCode || 500).json({
      success:false,
      data:null,
      message:error.message,
    });

  }

};

const getMine = async (req, res) => {

  try {

    const services = await getMyServices(
      req.user.id
    );


    res.status(200).json({
      success:true,
      data:services,
      message:"Services retrieved successfully",
    });


  } catch(error){

    res.status(error.statusCode || 500).json({
      success:false,
      data:null,
      message:error.message,
    });

  }

};

const update = async (req, res) => {
  try {
    const service = await updateService(
      req.user.id,
      req.params.id,
      req.body
    );

    res.status(200).json({
      success: true,
      data: service,
      message: "Service updated successfully",
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      data: null,
      message: error.message,
    });
  }
};

const remove = async (req, res) => {
  try {
    await deleteService(
      req.user.id,
      req.params.id
    );

    res.status(200).json({
      success: true,
      data: null,
      message: "Service deleted successfully",
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      data: null,
      message: error.message,
    });
  }
};

const getForTradesperson = async (req, res) => {
  try {
    const services = await getServicesByTradesperson(req.params.id);

    res.status(200).json({
      success: true,
      data: services,
      message: "Services retrieved successfully",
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
  getMine,
  update,
  remove,
  getForTradesperson,
};