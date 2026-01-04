import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { Alert } from '@twilio-paste/core/alert';
import { Theme } from '@twilio-paste/core/theme';
import { Text } from '@twilio-paste/core/text';
import { Button } from '@twilio-paste/core/button';
import { Box } from '@twilio-paste/core/box';
import { Stack } from '@twilio-paste/core/stack';

const CustomTaskList = () => {
  const [isOpen, setIsOpen] = useState(true);
  const [taskCount, setTaskCount] = useState(3);

  if (!isOpen) {
    return null;
  }

  const dismiss = () => setIsOpen(false);

  return (
    <Theme.Provider theme="default">
      <Stack orientation="vertical" spacing="space20">
        <Alert onDismiss={dismiss} variant="neutral">
          <Text>
            Welcome to BrainSAIT Enhanced Task Management. Currently managing {taskCount} active tasks.
          </Text>
        </Alert>

        <Box padding="space30">
          <Stack orientation="vertical" spacing="space20">
            <Text as="h4" fontSize="fontSize80" fontWeight="fontWeightBold">
              Quick Actions
            </Text>
            <Box display="flex" columnGap="space20" flexWrap="wrap">
              <Button variant="primary" size="small" onClick={() => setTaskCount(taskCount + 1)}>
                + Add Task
              </Button>
              <Button variant="secondary" size="small" onClick={() => setTaskCount(Math.max(0, taskCount - 1))}>
                - Remove Task
              </Button>
            </Box>
          </Stack>
        </Box>
      </Stack>
    </Theme.Provider>
  );
};

CustomTaskList.propTypes = {};

export default CustomTaskList;
