import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import OnboardMandir from './pages/onboarding/OnboardMandir';
import OnboardDham from './pages/onboarding/OnboardDham';
import HireStaff from './pages/onboarding/HireStaff';
import OnboardHotel from './pages/onboarding/OnboardHotel';
import OnboardAshram from './pages/onboarding/OnboardAshram';
import OnboardRestaurant from './pages/onboarding/OnboardRestaurant';
import OnboardLocalVendor from './pages/onboarding/OnboardLocalVendor';
import EditStaff from './pages/directories/EditStaff';
import EditMandir from './pages/directories/EditMandir';
import EditDham from './pages/directories/EditDham';
import MandirList from './pages/directories/MandirList';
import DhamList from './pages/directories/DhamList';
import HotelList from './pages/directories/HotelList';
import AshramList from './pages/directories/AshramList';
import RestaurantList from './pages/directories/RestaurantList';
import LocalVendorList from './pages/directories/LocalVendorList';
import StaffList from './pages/directories/StaffList';
import SevadarRequests from './pages/directories/SevadarRequests';
import GroupBookings from './pages/GroupBookings';
import HotelRequests from './pages/bookings/HotelRequests';
import AshramRequests from './pages/bookings/AshramRequests';
import EventBookings from './pages/bookings/EventBookings';
import EntityDetailsLayout from './pages/directories/entityDetails/EntityDetailsLayout';
import EntityOverview from './pages/directories/entityDetails/EntityOverview';
import EntityHotels from './pages/directories/entityDetails/EntityHotels';
import EntityRestaurants from './pages/directories/entityDetails/EntityRestaurants';
import EntityAshrams from './pages/directories/entityDetails/EntityAshrams';
import EntityEcommerce from './pages/directories/entityDetails/EntityEcommerce';
import CreateEvent from './pages/onboarding/CreateEvent';
import EventsList from './pages/directories/EventsList';
import Layout from './components/Layout';
import Products from './pages/ecommerce/Products';
import Categories from './pages/ecommerce/Categories';
import Orders from './pages/ecommerce/Orders';
import Coupons from './pages/ecommerce/Coupons';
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
          <Route path="/onboard-mandir" element={<OnboardMandir />} />
          <Route path="onboard-dham" element={<OnboardDham />} />
          <Route path="hire-staff" element={<HireStaff />} />
          <Route path="/onboard-hotel" element={<OnboardHotel />} />
          <Route path="/onboard-ashram" element={<OnboardAshram />} />
          <Route path="/onboard-restaurant" element={<OnboardRestaurant />} />
          <Route path="/onboard-local-vendor" element={<OnboardLocalVendor />} />
          <Route path="/edit-staff/:id" element={<EditStaff />} />
          
          {/* Booking & Management */}
          <Route path="/bookings/events" element={<EventBookings />} />
          <Route path="/bookings/hotels" element={<HotelRequests />} />
          <Route path="/bookings/ashrams" element={<AshramRequests />} />
          <Route path="/group-bookings" element={<GroupBookings />} />
          <Route path="settings" element={<div className="p-8">Settings Page Coming Soon</div>} />
          <Route path="/edit-mandir/:id" element={<EditMandir />} />
          <Route path="/edit-dham/:id" element={<EditDham />} />
          <Route path="/mandirs" element={<MandirList />} />
          <Route path="/dhams" element={<DhamList />} />
          <Route path="/hotels" element={<HotelList />} />
          <Route path="/ashrams" element={<AshramList />} />
          <Route path="/restaurants" element={<RestaurantList />} />
          <Route path="/local-vendors" element={<LocalVendorList />} />
          <Route path="/mandirs/:id/details" element={<EntityDetailsLayout type="mandir" />}>
            <Route index element={<Navigate to="overview" replace />} />
            <Route path="overview" element={<EntityOverview />} />
            <Route path="hotels" element={<EntityHotels />} />
            <Route path="restaurants" element={<EntityRestaurants />} />
            <Route path="ashrams" element={<EntityAshrams />} />
            <Route path="ecommerce" element={<EntityEcommerce />} />
          </Route>
          <Route path="/dhams/:id/details" element={<EntityDetailsLayout type="dham" />}>
            <Route index element={<Navigate to="overview" replace />} />
            <Route path="overview" element={<EntityOverview />} />
            <Route path="hotels" element={<EntityHotels />} />
            <Route path="restaurants" element={<EntityRestaurants />} />
            <Route path="ashrams" element={<EntityAshrams />} />
            <Route path="ecommerce" element={<EntityEcommerce />} />
          </Route>
          <Route path="/staff" element={<StaffList />} />
          <Route path="/sevadar-requests" element={<SevadarRequests />} />
          <Route path="/create-event" element={<CreateEvent />} />
          <Route path="/events" element={<EventsList />} />
          
          {/* E-Commerce */}
          <Route path="/ecommerce/overview" element={<Overview />} />
          <Route path="/ecommerce/products" element={<Products />} />
          <Route path="/ecommerce/categories" element={<Categories />} />
          <Route path="/ecommerce/orders" element={<Orders />} />
          <Route path="/ecommerce/coupons" element={<Coupons />} />
          <Route path="/ecommerce/customers" element={<Customers />} />
          <Route path="/ecommerce/returns" element={<Returns />} />
          <Route path="/ecommerce/feedback" element={<Feedback />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
