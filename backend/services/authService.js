const User = require('../models/User');
const Role = require('../models/Role');
const Customer = require('../models/Customer');
const Farmer = require('../models/Farmer');
const DeliveryPartner = require('../models/DeliveryPartner');
const Admin = require('../models/Admin');
const { hashPassword, comparePassword, generateToken } = require('../utils/authUtils');

exports.registerUser = async (userData) => {
  // Destructure the new enterprise schema fields
  const { 
    roleName, username, firstName, lastName, email, mobileNumber, 
    alternatePhone, password, dateOfBirth, gender, preferredLanguage, 
    address, termsAccepted, farmData, deliveryData 
  } = userData;

  const userExists = await User.findOne({ $or: [{ email }, { username }] });
  if (userExists) {
    const error = new Error('User already exists with this email or username');
    error.statusCode = 400;
    throw error;
  }

  const role = await Role.findOne({ roleName });
  if (!role) {
    const error = new Error(`Role '${roleName}' does not exist`);
    error.statusCode = 400;
    throw error;
  }

  const hashedPassword = await hashPassword(password);

  // Create base User with all new fields
  const user = await User.create({
    roleId: role._id, username, firstName, lastName, email,
    password: hashedPassword, mobileNumber, alternatePhone,
    dateOfBirth: dateOfBirth || null, gender, preferredLanguage,
    address, termsAccepted
  });

  // Create Sub-Profiles dynamically based on provided enterprise data
  if (roleName === 'Customer') {
    await Customer.create({ userId: user._id });
  } else if (roleName === 'Farmer') {
    await Farmer.create({ userId: user._id, ...farmData });
  } else if (roleName === 'DeliveryPartner') {
    await DeliveryPartner.create({ userId: user._id, ...deliveryData });
  } else if (roleName === 'Admin') {
    await Admin.create({ userId: user._id, department: 'General Administration' });
  }

  const token = generateToken(user._id, role.roleName);

  return {
    token,
    user: {
      id: user._id, firstName: user.firstName, lastName: user.lastName,
      email: user.email, role: role.roleName
    }
  };
};

exports.loginUser = async (email, password) => {
  const user = await User.findOne({ email }).populate('roleId');
  if (!user) {
    const error = new Error('Invalid credentials');
    error.statusCode = 401;
    throw error;
  }

  const isMatch = await comparePassword(password, user.password);
  if (!isMatch) {
    const error = new Error('Invalid credentials');
    error.statusCode = 401;
    throw error;
  }

  user.lastLogin = new Date();
  await user.save();

  const roleName = user.roleId.roleName;
  const token = generateToken(user._id, roleName);

  return {
    token,
    user: {
      id: user._id, firstName: user.firstName, lastName: user.lastName,
      email: user.email, role: roleName
    }
  };
};