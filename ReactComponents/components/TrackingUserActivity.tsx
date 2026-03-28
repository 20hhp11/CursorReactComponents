import { PropsWithChildren, useEffect, useRef } from 'react';

import { usePosStateManager } from '../contexts/PosStateManagerContext';

const DEFAULT_TIMEOUT_IN_SECONDS = 300;
const TIMEOUT_IN_MS = DEFAULT_TIMEOUT_IN_SECONDS * 1000;

interface IProps {
  enabled?: boolean;
}

export const TrackingUserActivity = ({
  children,
  enabled = false
}: PropsWithChildren<IProps>) => {
  const timeoutIdRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastActivityTimeRef = useRef<number | null>(null);
  const userActivityTimeoutRef = useRef<number>(0);

  const { processPreLockTerminalEvent } = usePosStateManager();

  const handleUserActivity = () => {
    lastActivityTimeRef.current = performance.now();
  };

  const stopTrackingUserActivity = () => {
    if (timeoutIdRef.current) {
      clearTimeout(timeoutIdRef.current);
      timeoutIdRef.current = null;
    }

    lastActivityTimeRef.current = null;
  };

  const startTrackingUserActivity = () => {
    stopTrackingUserActivity();

    userActivityTimeoutRef.current = TIMEOUT_IN_MS;
    lastActivityTimeRef.current = null;

    autoExitTimeoutHandler(TIMEOUT_IN_MS);
  };

  const autoExitTimeoutHandler = (timeoutInMilliseconds: number) => {
    timeoutIdRef.current = setTimeout(() => {
      let timeToNextTimeout = userActivityTimeoutRef.current;

      if (!lastActivityTimeRef.current) {
        processPreLockTerminalEvent();
      } else if (lastActivityTimeRef.current) {
        const currentTime = performance.now();
        const timeSinceLastActivity = currentTime - lastActivityTimeRef.current;
        timeToNextTimeout =
          userActivityTimeoutRef.current - timeSinceLastActivity;

        if (timeToNextTimeout <= 0) {
          timeToNextTimeout = userActivityTimeoutRef.current;
        }
      }

      lastActivityTimeRef.current = null;
      autoExitTimeoutHandler(timeToNextTimeout);
    }, timeoutInMilliseconds);
  };

  useEffect(() => {
    if (enabled) {
      startTrackingUserActivity();
    } else {
      stopTrackingUserActivity();
    }

    return () => {
      stopTrackingUserActivity();
    };
  }, [enabled]);

  return (
    <div
      onMouseDown={handleUserActivity}
      onMouseMove={handleUserActivity}
      onKeyDown={handleUserActivity}
      onWheel={handleUserActivity}
      onTouchStart={handleUserActivity}
      onTouchMove={handleUserActivity}
    >
      {children}
    </div>
  );
};
