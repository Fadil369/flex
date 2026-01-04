/**
 * BrainSAIT Configuration Example
 * Copy this file to brainsait.config.js and update with your values
 */

export const BRAINSAIT_CONFIG = {
  // API Configuration - Connected to Cloudflare Workers backend
  apiUrl: process.env.REACT_APP_BRAINSAIT_API || 'https://brainsait-api.brainsait-fadil.workers.dev',
  apiVersion: 'v1',
  
  // Authentication
  token: process.env.REACT_APP_BRAINSAIT_TOKEN || '',
  
  // Feature Flags
  features: {
    enableAnalytics: true,
    enableWellnessAlerts: true,
    enablePredictions: false, // Set to true when ML models ready
    enableTeamDashboard: false, // Coming soon
  },
  
  // Thresholds for Alerts
  thresholds: {
    cognitiveLoadWarning: 70,
    cognitiveLoadCritical: 85,
    performanceWarning: 60,
    engagementLow: 0.5,
  },
  
  // Metrics Update Interval (ms)
  updateInterval: 5000,
  
  // Polling Configuration
  polling: {
    enabled: true,
    interval: 10000, // 10 seconds
    retries: 3,
  },
  
  // Custom Scoring Weights (for calculatePerformanceScore)
  scoringWeights: {
    customerSatisfaction: 0.4,
    tasksCompleted: 0.3,
    adherenceRate: 0.2,
    handleTime: 0.1,
  },
};

/**
 * API Endpoints - Powered by Cloudflare Workers
 */
export const BRAINSAIT_ENDPOINTS = {
  health: '/health',
  metrics: '/metrics',
  metricsAgent: '/metrics/:agentId',
  metricsHistory: '/metrics/:agentId/history',
  agents: '/agents',
  agentsDetail: '/agents/:agentId',
};

/**
 * Default Headers for API Calls
 */
export const getApiHeaders = () => ({
  'Content-Type': 'application/json',
  'Authorization': `Bearer ${BRAINSAIT_CONFIG.token}`,
  'X-Plugin-Version': '0.1.0',
});

/**
 * API Helper: Make authenticated requests to BrainSAIT backend
 */
export const brainsaitFetch = async (endpoint: string, options: RequestInit = {}) => {
  const url = `${BRAINSAIT_CONFIG.apiUrl}${endpoint}`;
  
  const response = await fetch(url, {
    ...options,
    headers: {
      ...getApiHeaders(),
      ...options.headers,
    },
  });
  
  if (!response.ok) {
    throw new Error(`BrainSAIT API Error: ${response.status} ${response.statusText}`);
  }
  
  return response.json();
};

/**
 * Mock Data for Development/Testing
 */
export const getMockMetrics = () => ({
  agentScore: Math.random() * 100,
  taskComplexity: ['Low', 'Medium', 'High'][Math.floor(Math.random() * 3)],
  activeTime: `${String(Math.floor(Math.random() * 24)).padStart(2, '0')}:${String(Math.floor(Math.random() * 60)).padStart(2, '0')}:${String(Math.floor(Math.random() * 60)).padStart(2, '0')}`,
  engagementLevel: ['Low', 'Medium', 'High'][Math.floor(Math.random() * 3)],
  cognitiveLoad: Math.floor(Math.random() * 100),
  tasksCompleted: Math.floor(Math.random() * 50),
  customerSatisfaction: (Math.random() * 2 + 3).toFixed(1),
});

export default BRAINSAIT_CONFIG;
