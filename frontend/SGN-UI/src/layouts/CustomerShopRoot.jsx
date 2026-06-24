import { Outlet } from 'react-router-dom';
import { CartProvider } from '../contexts/CartContext.jsx';
import { ShopToastProvider } from '../contexts/ShopToastContext.jsx';
import CustomerCartModal from '../components/CustomerCartModal.jsx';
import WelcomePopup from '../components/WelcomePopup.jsx';
import ShopScrollToTop from '../components/customer/ShopScrollToTop.jsx';
import ScrollToTopButton from '../components/common/ScrollToTopButton.jsx';

export default function CustomerShopRoot() {
  return (
    <div className="customer-app min-h-screen bg-brand-surface">
      <ShopToastProvider>
        <CartProvider>
          <ShopScrollToTop />
          <WelcomePopup />
          <Outlet />
          <ScrollToTopButton />
          <CustomerCartModal />
        </CartProvider>
      </ShopToastProvider>
    </div>
  );
}
