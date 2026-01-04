import React, { lazy, Suspense } from 'react';
import { FlexPlugin } from '@twilio/flex-plugin';

const CustomTaskList = lazy(() => import('./components/CustomTaskList/CustomTaskList').catch(err => {
  console.error('Error loading CustomTaskList:', err);
  return { default: () => <div>Error loading component</div> };
}));

const BrainSAITAnalytics = lazy(() => import('./components/BrainSAITAnalytics/BrainSAITAnalytics').catch(err => {
  console.error('Error loading BrainSAITAnalytics:', err);
  return { default: () => <div>Error loading analytics</div> };
}));

const PLUGIN_NAME = 'BrainSAITPlugin';

export default class NamePlugin extends FlexPlugin {
  constructor() {
    super(PLUGIN_NAME);
  }

  /**
   * This code is run when your plugin is being started
   * Use this to modify any UI components or attach to the actions framework
   *
   * @param flex { typeof import('@twilio/flex-ui') }
   */
  async init(flex, manager) {
    try {
      const options = { sortOrder: -1 };
      
      // Add main task list with suspense boundary
      flex.AgentDesktopView.Panel1.Content.add(
        <Suspense fallback={<div style={{padding: '10px'}}>Loading...</div>}>
          <CustomTaskList key="NamePlugin-component" />
        </Suspense>,
        options
      );

      // Add BrainSAIT Analytics panel
      const analyticsOptions = { sortOrder: -2 };
      flex.AgentDesktopView.Panel1.Content.add(
        <Suspense fallback={<div style={{padding: '10px'}}>Loading Analytics...</div>}>
          <BrainSAITAnalytics key="BrainSAIT-analytics" manager={manager} />
        </Suspense>,
        analyticsOptions
      );

      console.log('✅ BrainSAIT Plugin initialized successfully');
    } catch (error) {
      console.error('Error initializing BrainSAIT Plugin:', error);
    }
  }
}
