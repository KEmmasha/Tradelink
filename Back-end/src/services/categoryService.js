const Category = require("../models/Category");

const getCategories = async () => {
  return await Category.find({ isActive: true })
    .sort({ name: 1 });
};

const createCategory = async (data) => {
  const existingCategory = await Category.findOne({
    name: data.name,
  });

  if (existingCategory) {
    const error = new Error("Category already exists");
    error.statusCode = 409;
    throw error;
  }

  return await Category.create({
    name: data.name,
    description: data.description,
  });
};

const updateCategory = async (categoryId, data) => {
  const category = await Category.findById(categoryId);

  if (!category) {
    const error = new Error("Category not found");
    error.statusCode = 404;
    throw error;
  }

  if (data.name !== undefined) {
    category.name = data.name;
  }

  if (data.description !== undefined) {
    category.description = data.description;
  }

  if (data.isActive !== undefined) {
    category.isActive = data.isActive;
  }

  await category.save();

  return category;
};

const deleteCategory = async (categoryId) => {
  const category = await Category.findById(categoryId);

  if (!category) {
    const error = new Error("Category not found");
    error.statusCode = 404;
    throw error;
  }

  category.isActive = false;
  await category.save();

  return category;
};

module.exports = {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
};