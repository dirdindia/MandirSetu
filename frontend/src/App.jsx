import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/landing/Home';
import Gallery from './pages/landing/Gallery';
import About from './pages/landing/About';
import Events from './pages/landing/Events';
import Contact from './pages/landing/Contact';
import SignIn from './pages/auth/SignIn';
import SignUp from './pages/auth/SignUp';
import Mandirs from './pages/mandirs/Mandirs';
import MandirDetail from './pages/mandirs/MandirDetail';
import Dhams from './pages/dhams/Dhams';
import DhamDetail from './pages/dhams/DhamDetail';
import HotelDetail from './pages/directories/HotelDetail';
import AshramDetail from './pages/directories/AshramDetail';
import RestaurantDetail from './pages/directories/RestaurantDetail';
import ProductDetail from './pages/ecommerce/ProductDetail';
import Cart from './pages/ecommerce/Cart';
import Checkout from './pages/ecommerce/Checkout';
import ServiceList from './pages/directories/ServiceList';
import Profile from './pages/user/Profile';
import GroupBooking from './pages/ecommerce/GroupBooking';
import Orders from './pages/user/Orders';
import MyBookings from './pages/user/MyBookings';
import MyEventBookings from './pages/user/MyEventBookings';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="gallery" element={<Gallery />} />
          <Route path="about" element={<About />} />
          <Route path="events" element={<Events />} />
          <Route path="contact" element={<Contact />} />
          <Route path="signin" element={<SignIn />} />
          <Route path="signup" element={<SignUp />} />
          <Route path="mandirs" element={<Mandirs />} />
          <Route path="mandir/:id" element={<MandirDetail />} />
          <Route path="dhams" element={<Dhams />} />
          <Route path="dham/:id" element={<DhamDetail />} />
          <Route path="hotels/:id" element={<HotelDetail />} />
          <Route path="ashrams/:id" element={<AshramDetail />} />
          <Route path="restaurants/:id" element={<RestaurantDetail />} />
          <Route path="shops/:id" element={<ProductDetail />} />
          <Route path="cart" element={<Cart />} />
          <Route path="checkout" element={<Checkout />} />
          <Route path="services" element={<ServiceList />} />
          <Route path="profile" element={<Profile />} />
          <Route path="group-booking" element={<GroupBooking />} />
          <Route path="orders" element={<Orders />} />
          <Route path="my-bookings" element={<MyBookings />} />
          <Route path="my-event-bookings" element={<MyEventBookings />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
