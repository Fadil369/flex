import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { Card } from '@twilio-paste/core/card';
import { Heading } from '@twilio-paste/core/heading';
import { Box } from '@twilio-paste/core/box';
import { Text } from '@twilio-paste/core/text';
import { Theme } from '@twilio-paste/core/theme';
import { Stack } from '@twilio-paste/core/stack';
import { Badge } from '@twilio-paste/core/badge';

const BrainSAITAnalytics = ({ manager }) => {
  const [metrics, setMetrics] = useState({
    agentScore: 85,
    taskComplexity: 'Medium',
    activeTime: '00:00:00',
    engagementLevel: 'High',
  });

  useEffect(() => {
    const timer = setInterval(() => {
      setMetrics((prev) => ({
        ...prev,
        activeTime: updateTimer(prev.activeTime),
      }));
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const updateTimer = (time) => {
    const [hours, minutes, seconds] = time.split(':').map(Number);
    let totalSeconds = hours * 3600 + minutes * 60 + seconds + 1;
    const h = Math.floor(totalSeconds / 3600);
    const m = Math.floor((totalSeconds % 3600) / 60);
    const s = totalSeconds % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const getEngagementColor = (level) => {
    switch (level) {
      case 'High':
        return 'success';
      case 'Medium':
        return 'warning';
      case 'Low':
        return 'error';
      default:
        return 'neutral';
    }
  };

  return (
    <Theme.Provider theme="default">
      <Card padding="space40" marginBottom="space40">
        <Stack orientation="vertical" spacing="space30">
          <Heading as="h3" variant="heading30">
            🧠 BrainSAIT Cognitive Analytics
          </Heading>

          <Box display="flex" columnGap="space40">
            <Box>
              <Text as="div" fontSize="fontSize80" fontWeight="fontWeightBold">
                {metrics.agentScore}%
              </Text>
              <Text as="div" fontSize="fontSize70" color="colorTextWeaker">
                Performance Score
              </Text>
            </Box>
            <Box>
              <Text as="div" fontSize="fontSize80" fontWeight="fontWeightBold">
                {metrics.activeTime}
              </Text>
              <Text as="div" fontSize="fontSize70" color="colorTextWeaker">
                Active Time
              </Text>
            </Box>
          </Box>

          <Box display="flex" columnGap="space30" rowGap="space20" flexWrap="wrap">
            <Box>
              <Text as="span" fontSize="fontSize70">
                Complexity:
              </Text>
              <Badge as="span" variant="neutral" marginLeft="space20">
                {metrics.taskComplexity}
              </Badge>
            </Box>
            <Box>
              <Text as="span" fontSize="fontSize70">
                Engagement:
              </Text>
              <Badge as="span" variant={getEngagementColor(metrics.engagementLevel)} marginLeft="space20">
                {metrics.engagementLevel}
              </Badge>
            </Box>
          </Box>

          <Text as="p" fontSize="fontSize70" color="colorTextWeaker">
            Real-time cognitive load monitoring and performance insights for optimal productivity.
          </Text>
        </Stack>
      </Card>
    </Theme.Provider>
  );
};

BrainSAITAnalytics.propTypes = {
  manager: PropTypes.object,
};

export default BrainSAITAnalytics;
