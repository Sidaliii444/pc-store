import asyncHandler from 'express-async-handler';
import Category from '../models/Category.js';

const getCategories = asyncHandler(async (req, res) => {
  const categories = await Category.find({ parent: null }).populate({
    path: 'parent',
    populate: { path: 'parent' },
  });
  res.json(categories);
});

const getCategoryBySlug = asyncHandler(async (req, res) => {
  const category = await Category.findOne({ slug: req.params.slug });
  if (category) {
    res.json(category);
  } else {
    res.status(404);
    throw new Error('Category not found');
  }
});

const createCategory = asyncHandler(async (req, res) => {
  const { name, nameAr, slug, image, parent } = req.body;
  const category = await Category.create({ name, nameAr, slug, image, parent });
  res.status(201).json(category);
});

const updateCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (category) {
    Object.assign(category, req.body);
    const updated = await category.save();
    res.json(updated);
  } else {
    res.status(404);
    throw new Error('Category not found');
  }
});

const deleteCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (category) {
    await Category.deleteMany({ parent: category._id });
    await category.deleteOne();
    res.json({ message: 'Category removed' });
  } else {
    res.status(404);
    throw new Error('Category not found');
  }
});

export { getCategories, getCategoryBySlug, createCategory, updateCategory, deleteCategory };
