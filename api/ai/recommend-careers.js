import { handleRecommendCareers } from '../../server/aiHandlers.mjs';
import { runPostHandler } from '../_utils.js';

export default function handler(req, res) {
  return runPostHandler(req, res, handleRecommendCareers);
}
