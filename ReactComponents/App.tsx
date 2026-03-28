import { Routes, Route } from 'react-router-dom';

import { LanguageProvider, useLanguage } from './contexts/LanguageContext';
import KioskHome from './pages/KioskHome';
import Catalog from './pages/Catalog';
import Product from './pages/Product';
import Payment from './pages/Payment';
import PaymentProcessing from './pages/PaymentProcessing';
import PaymentSuccess from './pages/PaymentSuccess';
import Search from './pages/Search';
import Assistance from './pages/Assistance';
import NotFound from './pages/NotFound';
import Welcome from './pages/Welcome';
import Root from './pages/Root';
import { useTranslation } from './hooks/useTranslation';
import { usePageChange } from './hooks/usePageChange';
import { usePosCartChange } from './hooks/usePosCartChange';
import { useLanguageChange } from './hooks/useLanguageChange';
import { useShowInfoMessageModal } from './hooks/useShowInfoMessageModal';
import { KioskStateManager } from '../../Managers/KioskStateManager';
import Preloader from './components/Preloader';
import InfoMessageModal from './components/InfoMessageModal';
import { TrackingUserActivity } from './components/TrackingUserActivity';

import './lib/i18n';
import './global.css';

interface IProps {
  kioskStateManager: KioskStateManager;
}

function App({ kioskStateManager }: IProps) {
  usePageChange(kioskStateManager);
  usePosCartChange();
  useLanguageChange();
  const { modalContent, isShowInfoMessageModal, setIsShowInfoMessageModal } =
    useShowInfoMessageModal();

  return (
    <div className="kiosk-app kiosk-app-container relative overflow-hidden">
      <TrackingUserActivity enabled>
        <LanguageProvider>
          <Routes>
            <Route path="/" element={<Root />} />
            <Route path="/welcome" element={<Welcome />} />
            <Route path="/kiosk" element={<KioskHome />} />
            <Route path="/catalog/:category" element={<Catalog />} />
            <Route path="/search" element={<Search />} />
            <Route path="/product/:productId" element={<Product />} />
            <Route path="/payment" element={<Payment />} />
            <Route path="/payment-processing" element={<PaymentProcessing />} />
            <Route path="/payment-success" element={<PaymentSuccess />} />
            <Route path="/assistance" element={<Assistance />} />

            <Route path="*" element={<NotFound />} />
          </Routes>

          <Preloader />

          <InfoMessageModal
            {...modalContent}
            isOpen={isShowInfoMessageModal}
            setIsOpen={setIsShowInfoMessageModal}
          />
        </LanguageProvider>
      </TrackingUserActivity>
    </div>
  );
}

export default App;
