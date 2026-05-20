/**
 * Admin Controller
 * Handles platform administration: user management, stats
 */
const { User, Job, Application, ResumeData, Skill } = require('../models');

/**
 * Get all users
 */
exports.getUsers = async (req, res, next) => {
  try {
    const { role, search, page = 1, limit = 20 } = req.query;
    const { Op } = require('sequelize');

    const where = {};
    if (role) where.role = role;
    if (search) {
      where[Op.or] = [
        { fullName: { [Op.like]: `%${search}%` } },
        { email: { [Op.like]: `%${search}%` } },
      ];
    }

    const offset = (parseInt(page) - 1) * parseInt(limit);

    const { rows: users, count: total } = await User.findAndCountAll({
      where,
      attributes: { exclude: ['passwordHash'] },
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit),
      offset,
    });

    res.json({
      users,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update a user (change role, etc.)
 */
exports.updateUser = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }

    const { role, fullName } = req.body;
    if (role) user.role = role;
    if (fullName) user.fullName = fullName;

    await user.save();

    res.json({
      message: 'User updated successfully',
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete a user
 */
exports.deleteUser = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }

    // Don't allow deleting yourself
    if (user.id === req.user.id) {
      return res.status(400).json({ error: 'You cannot delete your own account.' });
    }

    // Clean up related data
    await Application.destroy({ where: { userId: user.id } });
    await ResumeData.destroy({ where: { userId: user.id } });
    await Job.destroy({ where: { recruiterId: user.id } });
    await user.destroy();

    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    next(error);
  }
};

/**
 * Get platform statistics
 */
exports.getStats = async (req, res, next) => {
  try {
    const [
      totalUsers,
      totalCandidates,
      totalRecruiters,
      totalJobs,
      openJobs,
      totalApplications,
      totalResumes,
    ] = await Promise.all([
      User.count(),
      User.count({ where: { role: 'candidate' } }),
      User.count({ where: { role: 'recruiter' } }),
      Job.count(),
      Job.count({ where: { status: 'open' } }),
      Application.count(),
      ResumeData.count(),
    ]);

    // Recent activity
    const recentApplications = await Application.findAll({
      include: [
        { model: User, as: 'user', attributes: ['fullName', 'email'] },
        { model: Job, as: 'job', attributes: ['title', 'company'] },
      ],
      order: [['appliedAt', 'DESC']],
      limit: 10,
    });

    res.json({
      stats: {
        totalUsers,
        totalCandidates,
        totalRecruiters,
        totalJobs,
        openJobs,
        totalApplications,
        totalResumes,
      },
      recentApplications,
    });
  } catch (error) {
    next(error);
  }
};
