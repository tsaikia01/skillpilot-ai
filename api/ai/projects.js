import { handleProjects } from '../../server/aiHandlers.mjs';
import { runPostHandler } from '../_utils.js';

export default function handler(req, res) {
  return runPostHandler(req, res, handleProjects);
}
