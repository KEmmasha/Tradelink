const {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} = require("../services/categoryService");

const getAll = async (req, res) => {
  try {
    const categories = await getCategories();

    res.status(200).json({
      success: true,
      data: categories,
      message: "Categories retrieved successfully",
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      data: null,
      message: error.message,
    });
  }
};

const create = async (req, res) => {
  try {
    const category = await createCategory(req.body);

    res.status(201).json({
      success: true,
      data: category,
      message: "Category created successfully",
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      data: null,
      message: error.message,
    });
  }
};

const update = async (req, res) => {
  try {
    const category = await updateCategory(
      req.params.id,
      req.body
    );

    res.status(200).json({
      success: true,
      data: category,
      message: "Category updated successfully",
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
    await deleteCategory(req.params.id);

    res.status(200).json({
      success: true,
      data: null,
      message: "Category deleted successfully",
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      data: null,
      message: error.message,
    });
  }
};




// const remove = async (req, res) => {
//   try {
//     const category = await deleteCategory(req.params.id);

//     res.status(200).json({
//       success: true,
//       data: category,
//       message: "Category deleted successfully",
//     });
//   } catch (error) {
//     res.status(error.statusCode || 500).json({
//       success: false,
//       data: null,
//       message: error.message,
//     });
//   }
// };
module.exports = {
  getAll,
  create,
  update,
  remove,
};