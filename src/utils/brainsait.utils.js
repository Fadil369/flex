/**
 * BrainSAIT Utility Functions
 * Helper functions for cognitive analytics and agent performance tracking
 */

/**
 * Calculate agent performance score based on multiple factors
 * @param {Object} metrics - Metrics object with performance data
 * @returns {number} Performance score (0-100)
 */
export const calculatePerformanceScore = (metrics) => {
  const {
    tasksCompleted = 0,
    avgHandleTime = 0,
    customerSatisfaction = 0,
    adherenceRate = 0,
  } = metrics;

  // Weighted average: 40% satisfaction, 30% tasks, 20% adherence, 10% handle time
  const satisfactionScore = Math.min(customerSatisfaction * 1.25, 100);
  const tasksScore = Math.min(tasksCompleted * 10, 100);
  const adherenceScore = adherenceRate;
  const timeScore = Math.max(100 - avgHandleTime, 0);

  return Math.round(
    satisfactionScore * 0.4 +
    tasksScore * 0.3 +
    adherenceScore * 0.2 +
    timeScore * 0.1
  );
};

/**
 * Determine task complexity level
 * @param {number} taskScore - Task complexity score (0-100)
 * @returns {string} Complexity level
 */
export const getComplexityLevel = (taskScore = 50) => {
  if (taskScore < 30) return 'Low';
  if (taskScore < 70) return 'Medium';
  return 'High';
};

/**
 * Determine engagement level based on metrics
 * @param {number} activeTime - Time in seconds agent is actively working
 * @param {number} idleTime - Time in seconds agent is idle
 * @returns {string} Engagement level
 */
export const getEngagementLevel = (activeTime = 0, idleTime = 0) => {
  const engagementRatio = activeTime / (activeTime + idleTime || 1);
  if (engagementRatio > 0.8) return 'High';
  if (engagementRatio > 0.5) return 'Medium';
  return 'Low';
};

/**
 * Format time in seconds to HH:MM:SS format
 * @param {number} seconds - Seconds to format
 * @returns {string} Formatted time string
 */
export const formatTime = (seconds = 0) => {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
};

/**
 * Parse time string HH:MM:SS to seconds
 * @param {string} timeString - Time in HH:MM:SS format
 * @returns {number} Total seconds
 */
export const parseTimeToSeconds = (timeString = '00:00:00') => {
  const [hours, minutes, seconds] = timeString.split(':').map(Number);
  return hours * 3600 + minutes * 60 + seconds;
};

/**
 * Get recommended action based on cognitive load
 * @param {string} engagementLevel - Current engagement level
 * @param {number} performanceScore - Current performance score
 * @returns {string} Recommended action
 */
export const getRecommendedAction = (engagementLevel = 'Medium', performanceScore = 50) => {
  if (engagementLevel === 'High' && performanceScore > 80) {
    return 'Maintain current pace';
  }
  if (engagementLevel === 'Low' || performanceScore < 50) {
    return 'Consider taking a break';
  }
  if (performanceScore < 70) {
    return 'Review recent interactions';
  }
  return 'Performance optimized';
};

/**
 * Calculate cognitive load index (0-100)
 * @param {Object} factors - Factors affecting cognitive load
 * @returns {number} Cognitive load index
 */
export const calculateCognitiveLoad = (factors = {}) => {
  const {
    taskComplexity = 50,
    multitaskingLevel = 0,
    timeOnTask = 0,
    interruptions = 0,
  } = factors;

  const adjustedComplexity = Math.min(taskComplexity + multitaskingLevel * 10, 100);
  const fatigueBoost = Math.min(timeOnTask / 60, 20); // Max 20 points for fatigue
  const interruptionImpact = Math.min(interruptions * 5, 30); // Max 30 points

  return Math.min(adjustedComplexity + fatigueBoost + interruptionImpact, 100);
};

/**
 * Get wellness recommendation based on metrics
 * @param {Object} metrics - Agent metrics
 * @returns {string} Wellness recommendation
 */
export const getWellnessRecommendation = (metrics = {}) => {
  const { cognitiveLoad = 50, performanceScore = 50, stressLevel = 'moderate' } = metrics;

  if (cognitiveLoad > 80 || stressLevel === 'high') {
    return 'Priority: Take immediate break to prevent burnout';
  }
  if (cognitiveLoad > 60) {
    return 'Suggestion: Schedule a break within the next hour';
  }
  if (performanceScore > 85 && cognitiveLoad < 60) {
    return 'Excellent work! You\'re in peak performance state';
  }
  return 'Continue monitoring cognitive load';
};

/**
 * Batch process multiple agent metrics
 * @param {Array} agents - Array of agent metric objects
 * @returns {Array} Processed agent data with scores
 */
export const processAgentMetrics = (agents = []) => {
  return agents.map((agent) => ({
    ...agent,
    performanceScore: calculatePerformanceScore(agent.metrics),
    cognitiveLoad: calculateCognitiveLoad(agent.metrics),
    engagement: getEngagementLevel(agent.activeTime, agent.idleTime),
    recommendation: getWellnessRecommendation(agent.metrics),
  }));
};

export default {
  calculatePerformanceScore,
  getComplexityLevel,
  getEngagementLevel,
  formatTime,
  parseTimeToSeconds,
  getRecommendedAction,
  calculateCognitiveLoad,
  getWellnessRecommendation,
  processAgentMetrics,
};
