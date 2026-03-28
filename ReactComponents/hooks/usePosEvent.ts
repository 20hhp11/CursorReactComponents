import { useEffect, useState } from 'react';

import { CustomEvents } from '../../../Constants/CustomEvents';
import { usePosEventManager } from '../contexts/PosEventManagerContext';

export const usePosEvent = <T = unknown, R = unknown>(
  event: CustomEvents,
  handler?: (eventDetail: T) => void
) => {
  const [pendingEvent, setPendingEvent] = useState<CustomEventInit<T> | null>(
    null
  );
  const { posEventManager } = usePosEventManager();

  useEffect(() => {
    const listener = (event: CustomEventInit<T>) => {
      if (event?.detail) {
        handler?.(event.detail);
      } else {
        console.log(`Custom event "${event}" has no detail payload.`);
      }

      setPendingEvent(event);
    };

    posEventManager.addEventListener(event, listener);

    return () => {
      posEventManager.removeEventListener(event, listener);
    };
  }, [event, handler, posEventManager]);

  const unsubscribeFromEvent = () => {
    setPendingEvent(null);
  };

  const sendEventResponse = (canceled: boolean, value?: R) => {
    posEventManager.emit(event, {
      canceled,
      value
    });
    unsubscribeFromEvent();
  };

  const resolveEventResponse = (value?: R) => {
    sendEventResponse(false, value);
  };

  const rejectEventResponse = () => {
    sendEventResponse(true);
  };

  return {
    pendingEvent,
    resolveEventResponse,
    rejectEventResponse,
    sendEventResponse,
    unsubscribeFromEvent
  };
};
