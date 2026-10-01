import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import OnboardHotel from './pages/onboarding/OnboardHotel';
import OnboardRestaurant from './pages/onboarding/OnboardRestaurant';
import OnboardLocalVendor from './pages/onboarding/OnboardLocalVendor';
import Settings from './pages/Settings';
import HotelList from './pages/directories/HotelList';
import RestaurantList from './pages/directories/RestaurantList';
import LocalVendorList from './pages/directories/LocalVendorList';
import Layout from './components/Layout';
import GroupBookings from './pages/GroupBookings';
import HotelRequests from './pages/bookings/HotelRequests';
import RestaurantRequests from './pages/bookings/RestaurantRequests';
import EventBookings from './pages/bookings/EventBookings';
import CreateEvent from './pages/onboarding/CreateEvent';
import EventsList from './pages/directories/EventsList';

import Products from './pages/ecommerce/Products';
import Categories from './pages/ecommerce/Categories';
import Coupons from './pages/ecommerce/Coupons';
import Orders from './pages/ecommerce/Orders';
import Overview from './pages/ecommerce/Overview';
import Customers from './pages/ecommerce/Customers';
import Returns from './pages/ecommerce/Returns';
import Feedback from './pages/ecommerce/Feedback';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />
        
        <Route element={<Layout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/onboarding/hotel" element={<OnboardHotel />} />
          <Route path="/onboarding/restaurant" element={<OnboardRestaurant />} />
          <Route path="/onboarding/local-vendor" element={<OnboardLocalVendor />} />
          <Route path="/onboarding/event" element={<CreateEvent />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/directories/hotels" element={<HotelList />} />
          <Route path="/directories/restaurants" element={<RestaurantList />} />
          <Route path="/directories/local-vendors" element={<LocalVendorList />} />
          <Route path="/directories/events" element={<EventsList />} />
          <Route path="/group-bookings" element={<GroupBookings />} />
          <Route path="/bookings/hotels" element={<HotelRequests />} />
          <Route path="/bookings/restaurants" element={<RestaurantRequests />} />
          <Route path="/bookings/events" element={<EventBookings />} />
          
          <Route path="/ecommerce/overview" element={<Overview />} />
          <Route path="/ecommerce/products" element={<Products />} />
          <Route path="/ecommerce/categories" element={<Categories />} />
          <Route path="/ecommerce/coupons" element={<Coupons />} />
          <Route path="/ecommerce/orders" element={<Orders />} />
          <Route path="/ecommerce/customers" element={<Customers />} />
          <Route path="/ecommerce/returns" element={<Returns />} />
          <Route path="/ecommerce/feedback" element={<Feedback />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
