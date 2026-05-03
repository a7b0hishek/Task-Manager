const Project = require('../models/Project');
const mongoose = require('mongoose');

const validateObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

// ✅ CHECK PROJECT ROLE
// Verifies user has a specific role in the project
const checkProjectRole = (...allowedRoles) => {
  return async (req, res, next) => {
    try {
      const userId = req.user.id;
      const projectId = req.params.projectId || req.params.id;

      console.log('🔐 Checking project role:', { userId, projectId, allowedRoles });

      if (!validateObjectId(projectId)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid Project ID',
        });
      }

      const project = await Project.findById(projectId);
      if (!project) {
        return res.status(404).json({
          success: false,
          message: 'Project not found',
        });
      }

      // ✅ Check if user is owner (always has all permissions)
      if (project.owner.toString() === userId) {
        req.userProjectRole = 'owner';
        console.log('✅ User is project owner');
        return next();
      }

      // ✅ Check if user is in members array with specific role
      const memberEntry = project.members.find(
        member => member.user.toString() === userId
      );

      if (!memberEntry) {
        return res.status(403).json({
          success: false,
          message: 'You are not a member of this project',
        });
      }

      // ✅ Check if user's role is allowed
      if (!allowedRoles.includes(memberEntry.role)) {
        return res.status(403).json({
          success: false,
          message: `This action requires one of these roles: ${allowedRoles.join(', ')}`,
        });
      }

      req.userProjectRole = memberEntry.role;
      console.log(`✅ User has role: ${memberEntry.role}`);
      next();
    } catch (error) {
      console.error('❌ Error checking project role:', error);
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  };
};

// ✅ CHECK PROJECT OWNER
// Stricter check: only owner can proceed
const checkProjectOwner = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const projectId = req.params.projectId || req.params.id;

    console.log('👑 Checking project owner:', { userId, projectId });

    if (!validateObjectId(projectId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid Project ID',
      });
    }

    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found',
      });
    }

    if (project.owner.toString() !== userId && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Only project owner can perform this action',
      });
    }

    console.log('👑 User is project owner');
    next();
  } catch (error) {
    console.error('❌ Error checking project owner:', error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ✅ CHECK PROJECT MEMBER (Owner or Member role)
const checkProjectMember = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const projectId = req.params.projectId || req.params.id;

    console.log('👥 Checking project member:', { userId, projectId });

    if (!validateObjectId(projectId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid Project ID',
      });
    }

    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found',
      });
    }

    // Owner has all permissions
    if (project.owner.toString() === userId) {
      req.userProjectRole = 'owner';
      return next();
    }

    // Check member role
    const memberEntry = project.members.find(
      member => member.user.toString() === userId
    );

    if (!memberEntry || !['owner', 'member'].includes(memberEntry.role)) {
      return res.status(403).json({
        success: false,
        message: 'Only project members can perform this action',
      });
    }

    req.userProjectRole = memberEntry.role;
    console.log(`👥 User is project member with role: ${memberEntry.role}`);
    next();
  } catch (error) {
    console.error('❌ Error checking project member:', error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ✅ CHECK PROJECT ACCESS (Any role)
const checkProjectAccess = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const projectId = req.params.projectId || req.params.id;

    console.log('👁️ Checking project access:', { userId, projectId });

    if (!validateObjectId(projectId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid Project ID',
      });
    }

    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found',
      });
    }

    // Owner has access
    if (project.owner.toString() === userId) {
      req.userProjectRole = 'owner';
      return next();
    }

    // Check if user is member (any role)
    const memberEntry = project.members.find(
      member => member.user.toString() === userId
    );

    if (!memberEntry) {
      return res.status(403).json({
        success: false,
        message: 'You do not have access to this project',
      });
    }

    req.userProjectRole = memberEntry.role;
    console.log(`👁️ User has access with role: ${memberEntry.role}`);
    next();
  } catch (error) {
    console.error('❌ Error checking project access:', error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  checkProjectRole,
  checkProjectOwner,
  checkProjectMember,
  checkProjectAccess,
};
