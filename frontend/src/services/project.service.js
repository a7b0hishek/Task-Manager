import api from './api';
import { ENDPOINTS } from '../utils/constants';

/**
 * Fetch all projects
 * @returns {Promise}
 */
export const getProjects = () =>
  api.get(ENDPOINTS.PROJECTS);

/**
 * Fetch single project by ID
 * @param {string} projectId - Project ID
 * @returns {Promise}
 */
export const getProject = (projectId) =>
  api.get(`${ENDPOINTS.PROJECTS}/${projectId}`);

/**
 * Create new project
 * @param {Object} projectData - Project data
 * @returns {Promise}
 */
export const createProject = (projectData) =>
  api.post(ENDPOINTS.PROJECTS, projectData);

/**
 * Update project
 * @param {string} projectId - Project ID
 * @param {Object} projectData - Updated project data
 * @returns {Promise}
 */
export const updateProject = (projectId, projectData) =>
  api.put(`${ENDPOINTS.PROJECTS}/${projectId}`, projectData);

/**
 * Delete project
 * @param {string} projectId - Project ID
 * @returns {Promise}
 */
export const deleteProject = (projectId) =>
  api.delete(`${ENDPOINTS.PROJECTS}/${projectId}`);

export default {
  getProjects,
  getProject,
  createProject,
  updateProject,
  deleteProject,
};
