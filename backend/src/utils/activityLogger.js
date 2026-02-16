/**
 * Appends an activity entry to a task document and saves it.
 * @param {object} task - Mongoose Task document
 * @param {string} action - Human-readable description of the action
 * @param {string} userId - ID of the user who performed the action
 * @param {object} [meta] - Optional snapshot of old/new values
 */
const logActivity = async (task, action, userId, meta = {}) => {
  task.activity.push({ action, performedBy: userId, meta });
  await task.save();
};

module.exports = logActivity;
