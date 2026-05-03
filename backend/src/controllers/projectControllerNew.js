const Project = require('../models/Project');
const User = require('../models/User');
const mongoose = require('mongoose');

const validateObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

// ✅ CREATE PROJECT
exports.createProject = async (req, res) => {
  try {
    const { title, description } = req.body;
    const userId = req.user.id;

    console.log('📁 Creating project:', { title, userId });

    if (!title || title.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Project title is required',
      });
    }

    const project = await Project.create({
      title: title.trim(),
      description: description?.trim() || '',
      owner: new mongoose.Types.ObjectId(userId),
      members: [], // Owner is not in members array
    }).then(p =>
      p.populate('owner', 'name email').populate('members.user', 'name email')
    );

    res.status(201).json({
      success: true,
      message: 'Project created successfully',
      data: project,
    });
  } catch (error) {
    console.error('❌ Error creating project:', error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ✅ GET ALL PROJECTS (with role filtering)
exports.getProjects = async (req, res) => {
  try {
    const userId = req.user.id;
    const userRole = req.user.role;

    console.log('📚 Getting projects for user:', { userId, userRole });

    let projects;

    if (userRole === 'admin') {
      // Admin sees all projects
      projects = await Project.find()
        .populate('owner', 'name email')
        .populate('members.user', 'name email');
    } else {
      // Regular user sees: owned projects + projects they're members of
      projects = await Project.find({
        $or: [
          { owner: new mongoose.Types.ObjectId(userId) },
          { 'members.user': new mongoose.Types.ObjectId(userId) },
        ],
      })
        .populate('owner', 'name email')
        .populate('members.user', 'name email');
    }

    // Add user's role for each project
    const projectsWithRole = projects.map(project => {
      const projectObj = project.toObject();

      if (projectObj.owner._id.toString() === userId) {
        projectObj.userRole = 'owner';
      } else {
        const member = projectObj.members.find(
          m => m.user._id.toString() === userId
        );
        projectObj.userRole = member?.role || null;
      }

      return projectObj;
    });

    res.json({
      success: true,
      data: projectsWithRole,
      count: projectsWithRole.length,
    });
  } catch (error) {
    console.error('❌ Error fetching projects:', error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ✅ GET PROJECT BY ID
exports.getProjectById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!validateObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid Project ID',
      });
    }

    const project = await Project.findById(id)
      .populate('owner', 'name email')
      .populate('members.user', 'name email');

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found',
      });
    }

    res.json({
      success: true,
      data: project,
    });
  } catch (error) {
    console.error('❌ Error fetching project:', error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ✅ UPDATE PROJECT (Owner only)
exports.updateProject = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, status } = req.body;

    console.log('✏️ Updating project:', { id });

    if (!validateObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid Project ID',
      });
    }

    if (title && !title.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Project title cannot be empty',
      });
    }

    const project = await Project.findByIdAndUpdate(
      id,
      {
        title: title?.trim(),
        description: description?.trim(),
        status,
      },
      { new: true }
    )
      .populate('owner', 'name email')
      .populate('members.user', 'name email');

    res.json({
      success: true,
      message: 'Project updated successfully',
      data: project,
    });
  } catch (error) {
    console.error('❌ Error updating project:', error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ✅ DELETE PROJECT (Owner only)
exports.deleteProject = async (req, res) => {
  try {
    const { id } = req.params;

    console.log('🗑️ Deleting project:', { id });

    if (!validateObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid Project ID',
      });
    }

    const project = await Project.findById(id);
    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found',
      });
    }

    await Project.findByIdAndDelete(id);

    res.json({
      success: true,
      message: 'Project deleted successfully',
    });
  } catch (error) {
    console.error('❌ Error deleting project:', error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ✅ ADD MEMBER (Owner only)
exports.addMember = async (req, res) => {
  try {
    const { id } = req.params;
    const { memberId, role = 'member' } = req.body;

    console.log('👤 Adding member:', { id, memberId, role });

    if (!memberId || memberId.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Member ID is required',
      });
    }

    if (!['owner', 'member', 'viewer'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid role. Must be owner, member, or viewer',
      });
    }

    if (!validateObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid Project ID',
      });
    }

    if (!validateObjectId(memberId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid Member ID',
      });
    }

    const project = await Project.findById(id);
    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found',
      });
    }

    // Check if user already exists in members
    const existingMember = project.members.find(
      member => member.user.toString() === memberId
    );

    if (existingMember) {
      return res.status(400).json({
        success: false,
        message: 'User is already a member of this project',
      });
    }

    if (project.owner.toString() === memberId) {
      return res.status(400).json({
        success: false,
        message: 'Cannot add project owner as member',
      });
    }

    // Verify user exists
    const user = await User.findById(memberId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    // Add member with role
    project.members.push({
      user: new mongoose.Types.ObjectId(memberId),
      role,
    });

    await project.save();
    await project.populate('members.user', 'name email');

    res.json({
      success: true,
      message: `Member added successfully with ${role} role`,
      data: project,
    });
  } catch (error) {
    console.error('❌ Error adding member:', error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ✅ UPDATE MEMBER ROLE (Owner only)
exports.updateMemberRole = async (req, res) => {
  try {
    const { projectId, memberId } = req.params;
    const { role } = req.body;

    console.log('🔄 Updating member role:', { projectId, memberId, role });

    if (!role || !['owner', 'member', 'viewer'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid role. Must be owner, member, or viewer',
      });
    }

    if (!validateObjectId(projectId) || !validateObjectId(memberId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid Project or Member ID',
      });
    }

    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found',
      });
    }

    const member = project.members.find(m => m.user.toString() === memberId);
    if (!member) {
      return res.status(404).json({
        success: false,
        message: 'Member not found in project',
      });
    }

    member.role = role;
    await project.save();
    await project.populate('members.user', 'name email');

    res.json({
      success: true,
      message: 'Member role updated successfully',
      data: project,
    });
  } catch (error) {
    console.error('❌ Error updating member role:', error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ✅ REMOVE MEMBER (Owner only)
exports.removeMember = async (req, res) => {
  try {
    const { projectId, memberId } = req.params;

    console.log('❌ Removing member:', { projectId, memberId });

    if (!validateObjectId(projectId) || !validateObjectId(memberId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid Project or Member ID',
      });
    }

    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found',
      });
    }

    // Remove member
    project.members = project.members.filter(
      member => member.user.toString() !== memberId
    );

    await project.save();
    await project.populate('members.user', 'name email');

    res.json({
      success: true,
      message: 'Member removed successfully',
      data: project,
    });
  } catch (error) {
    console.error('❌ Error removing member:', error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ✅ GET PROJECT MEMBERS
exports.getMembers = async (req, res) => {
  try {
    const { id } = req.params;

    if (!validateObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid Project ID',
      });
    }

    const project = await Project.findById(id)
      .populate('owner', 'name email')
      .populate('members.user', 'name email');

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found',
      });
    }

    const allMembers = [
      {
        user: project.owner,
        role: 'owner',
      },
      ...project.members,
    ];

    res.json({
      success: true,
      data: allMembers,
      count: allMembers.length,
    });
  } catch (error) {
    console.error('❌ Error fetching members:', error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
