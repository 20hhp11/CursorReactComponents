import { useState } from 'react';

import { CustomEvents } from '../../../Constants/CustomEvents';
import { IKioskModalContent } from '../../../Flows/Interfaces';
import { usePosEvent } from './usePosEvent';

const INITIAL_STATE = {
  title: {},
  message: {},
  isError: false
};

export const useShowInfoMessageModal = () => {
  const [isShowInfoMessageModal, setIsShowInfoMessageModal] = useState(false);
  const [modalContent, setModalContent] =
    useState<IKioskModalContent>(INITIAL_STATE);

  usePosEvent<IKioskModalContent>(
    CustomEvents.ShowInfoMessageAction,
    (content) => {
      setIsShowInfoMessageModal(true);
      setModalContent(content);
    }
  );

  usePosEvent(CustomEvents.CloseInfoMessageAction, () => {
    setIsShowInfoMessageModal(false);
    setModalContent(INITIAL_STATE);
  });

  return { modalContent, isShowInfoMessageModal, setIsShowInfoMessageModal };
};
