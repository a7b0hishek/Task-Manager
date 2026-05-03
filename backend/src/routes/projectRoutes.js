const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const {
  checkProjectRole,
  checkProjectOwner,
  checkProjectMember,
  checkProjectAccess,
} = require('../middleware/projectRoleMiddleware');
const {
  createProject,
  getProjects,
  getProjectById,
  updateProject,
  deleteProject,
  addMember,
  updateMemberRole,
  removeMember,
  getMembers,
} = require('../controllers/projectController');

const router = express.Router();

router.use(authMiddleware);

// ✅ PROJECT ROUTES
router.post('/', createProject);
router.get('/', getProjects);

// ✅ Specific project routes (with role-based access)
router.get('/:id', checkProjectAccess, getProjectById);
router.put('/:id', checkProjectOwner, updateProject);
router.delete('/:id', checkProjectOwner, deleteProject);

// ✅ MEMBER MANAGEMENT (Owner only)
router.post('/:id/members', checkProjectOwner, addMember);
router.get('/:id/members', checkProjectAccess, getMembers);
router.put('/:projectId/members/:memberId/role', checkProjectOwner, updateMemberRole);
router.delete('/:projectId/members/:memberId', checkProjectOwner, removeMember);

module.exports = router;
