import { useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import SearchView from '../components/SearchView';

export default function Search() {
  const navigate = useNavigate();
  const location = useLocation();

  // Get the previous location from state, default to kiosk
  const previousLocation = location.state?.from || '/kiosk';

  const handleBack = useCallback(() => {
    // Navigate back to the previous location (usually the catalog category)
    navigate(previousLocation, {
      replace: true,
      // Preserve any state that was passed to the search page
      state: location.state?.previousState
    });
  }, [navigate, previousLocation, location.state]);

  return <SearchView onBack={handleBack} />;
}
