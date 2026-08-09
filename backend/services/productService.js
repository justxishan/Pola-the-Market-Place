const Product = require('../models/Product');
const Farmer = require('../models/Farmer');

const notFound = (msg) => { const e = new Error(msg); e.statusCode = 404; return e; };

exports.createProduct = async (userId, data) => {
  const farmer = await Farmer.findOne({ userId });
  if (!farmer) throw notFound('Farmer profile not found');
  return Product.create({ ...data, farmerId: farmer._id });
};

exports.listProducts = async ({ category, search, page = 1, limit = 20 }) => {
  const filter = { status: 'Active' };
  if (category) filter.categoryId = category;
  if (search) filter.productName = { $regex: search, $options: 'i' };

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(50, Number(limit) || 20);
  const skip = (pageNum - 1) * limitNum;

  const [items, total] = await Promise.all([
    Product.find(filter)
      .populate('categoryId', 'categoryName')
      .populate({
        path: 'farmerId',
        select: 'farmName',
        populate: { path: 'userId', select: 'firstName lastName' }
      })
      .skip(skip).limit(limitNum).sort({ createdAt: -1 }),
    Product.countDocuments(filter)
  ]);

  return { items, total, page: pageNum, pages: Math.ceil(total / limitNum) };
};

exports.getProduct = async (id) => {
  const product = await Product.findById(id).populate('categoryId').populate({
    path: 'farmerId',
    populate: { path: 'userId', select: 'firstName lastName' }
  });
  if (!product) throw notFound('Product not found');
  return product;
};

exports.updateProduct = async (userId, productId, data) => {
  const farmer = await Farmer.findOne({ userId });
  if (!farmer) throw notFound('Farmer profile not found');

  const product = await Product.findOneAndUpdate(
    { _id: productId, farmerId: farmer._id },
    data,
    { new: true, runValidators: true }
  );
  if (!product) throw notFound('Product not found or not yours');
  return product;
};

exports.listMyProducts = async (userId) => {
  const farmer = await Farmer.findOne({ userId });
  if (!farmer) throw notFound('Farmer profile not found');
  return Product.find({ farmerId: farmer._id }).populate('categoryId', 'categoryName').sort({ createdAt: -1 });
};
