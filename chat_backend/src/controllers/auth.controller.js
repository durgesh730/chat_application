const { Auth, Invite } = require("../models");
const { AuthServices } = require("../service");
const ErrorResponse = require("../utils/ErrorResponse");
const asyncHandler = require("../middleware/asyncHandler");

/**
 * This function is used to create a new user account.
 * @param {Object} req - Express request object.
 * @param {Object} res - Express response object.
 * @returns {Object} - Returns the created user object.
 */
const createAccount = asyncHandler(async (req, res) => {
    const user = await AuthServices.createAccount(req.body);
    return res.status(201).json({ success: true, data: user });
});

/**
 * This function is used to create a new register.
 * @param {Object} req - Express request object.
 * @param {Object} res - Express response object.
 * @returns {Object} - Returns the created user object.
 */
const newRegister = asyncHandler(async (req, res) => {
    const user = await AuthServices.newRegister(req.body)
    return res.status(201).json({ success: true, data: user })
})

/**
 * This function is used to log in a user with email and password.
 * @param {Object} req - Express request object.
 * @param {Object} res - Express response object.
 * @returns {Object} - Returns the authenticated user object and sets a JWT token in the cookie.
 */
const loginWithEmailAndPass = asyncHandler(async (req, res) => {
    const { email, password } = req.body;
    const user = await AuthServices.loginWithEmailAndPass(email, password);
    const jwt = user.jwt
    return res
        .cookie('token', jwt.token, { maxAge: process.env.MAX_AGE_FOR_TOKEN, httpOnly: true, sameSite: 'none', secure: true })
        .status(200)
        .json(user);
});

/**
 * This function is used to initiate the password reset process.
 * @param {Object} req - Express request object.
 * @param {Object} res - Express response object.
 * @returns {Object} - Returns a message indicating that the reset password email has been sent.
 */
const forgetPassword = asyncHandler(async (req, res) => {
    const { email } = req.body;
    const data = await AuthServices.forgetPassword(email);
    return res.status(200).json({ success: true, message: data });
});

/**
 * This function is used to reset the user's password using a token.
 * @param {Object} req - Express request object.
 * @param {Object} res - Express response object.
 * @returns {Object} - Returns a message indicating that the password has been successfully changed.
 */
const resetPassword = asyncHandler(async (req, res) => {
    const { token } = req.query;
    const { newPassword } = req.body;
    const data = await AuthServices.resetPassword(token, newPassword);
    return res.status(200).json({ success: true, data });
});

/**
 * Validates if the Auth exists and retrieves their details.
 * @param {Object} req - Express request object containing user details in `req.user_detail`.
 * @param {Object} res - Express response object.
 * @throws {ErrorResponse} - Throws an error if the user is not found.
 * @returns {Object} - JSON response containing the Auth's details.
 */
const validateAuth = asyncHandler(async (req, res) => {
    const userId = req.user_detail._id;
    if (!userId) {
        throw new ErrorResponse("User Not Found", 400);
    }

    const user = await Auth.findById(userId).select('-password -resetToken -emailVerified');
    if (user && (!user.username || !user.uniqueId)) {
        await user.save(); // triggers pre-save to auto-generate username and uniqueId
    }

    return res.status(200).json({ success: true, data: user });
});

/**
 * Updates the profile of the authenticated user.
 * @param {Object} req - Express request object containing the updated profile in the body and user details in `req.user_detail`.
 * @param {Object} res - Express response object.
 * @returns {Object} - JSON response indicating success and the updated profile data.
 */

const updateProfile = asyncHandler(async (req, res) => {
    const userId = req.user_detail._id;
    const data = await AuthServices.updateProfile(req.body, userId)
    return res.status(200).json({ success: true, data, message: "Profile Updated Successfully" });
})

/**
 * Retrieves a paginated list of all users by their public profile.
 * High-performance (lean) and strictly hides email, real name, and phone.
 * @param {Object} req - Express request object containing pagination parameters in query string (`page` and `limit`).
 * @param {Object} res - Express response object.
 * @returns {Object} - JSON response containing paginated user data.
 */

const getAllUsers = asyncHandler(async (req, res) => {
    const userId = req.user_detail._id;
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 20));
    const skip = (page - 1) * limit;

    const rawSearch = typeof req.query.search === 'string'
        ? req.query.search.trim().replace(/^@/, '')
        : '';

    // Privacy guard: never expose user directory unless user searches (min 2 chars)
    if (rawSearch.length < 2) {
        return res.status(200).json({
            success: true,
            data: [],
            currentPage: page,
            totalPages: 0,
            totalItems: 0,
            limit,
        });
    }

    // Escape regex special characters so symbols like "." don't match all users
    const escapedTerm = rawSearch.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

    // Exclude users who blocked the current user
    const blockedByOthers = await Invite.find({
        status: 'blocked',
        $or: [
            { senderId: userId, blockedBy: { $ne: userId } },
            { receiverId: userId, blockedBy: { $ne: userId } },
        ],
    })
        .select('senderId receiverId')
        .lean();

    const excludedIds = [
        userId,
        ...blockedByOthers.map((inv) =>
            String(inv.senderId) === String(userId) ? inv.receiverId : inv.senderId
        ),
    ];

    const filter = {
        _id: { $nin: excludedIds },
        $or: [
            { username: { $regex: escapedTerm, $options: 'i' } },
            { uniqueId: { $regex: escapedTerm, $options: 'i' } },
        ],
    };

    // High performance lean projection: strictly hides email, phone, name
    const users = await Auth.find(filter)
        .select('_id username uniqueId profile_image isOnline lastSeen')
        .sort({ isOnline: -1, lastSeen: -1 })
        .skip(skip)
        .limit(limit)
        .lean();

    const totalItems = await Auth.countDocuments(filter);

    return res.status(200).json({
        success: true,
        data: users,
        currentPage: page,
        totalPages: Math.ceil(totalItems / limit),
        totalItems,
        limit,
    });
});

/**
 * Deletes a user account by its ID.
 * @param {Object} req - Express request object containing the `id` parameter in the URL.
 * @param {Object} res - Express response object.
 * @returns {Object} - JSON response indicating success or failure of the delete operation.
 */

const deleteAccount = asyncHandler(async (req, res) => {
    const { id } = req.params
    if (!id) {
        throw new ErrorResponse("Account Id Required", 400)
    }
    const data = await Auth.findByIdAndDelete(id)
    return res.status(200).json({ success: true, data, message: "Deleted Successfully" });
})

module.exports = {
    createAccount,
    loginWithEmailAndPass,
    forgetPassword,
    resetPassword,
    validateAuth,
    updateProfile,
    getAllUsers,
    deleteAccount,
    newRegister
};
