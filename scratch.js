const fs = require('fs');
const path = require('path');

const convertFile = (src, dest) => {
  if (!fs.existsSync(src)) return;
  
  let content = fs.readFileSync(src, 'utf8');

  // Terminology replacements
  content = content.replace(/HotelRequests/g, 'RestaurantRequests');
  content = content.replace(/Hotel Bookings/g, 'Restaurant Bookings');
  content = content.replace(/hotel-bookings/g, 'restaurant-bookings');
  content = content.replace(/hotel Bookings/g, 'restaurant bookings');
  content = content.replace(/Hotel/g, 'Restaurant');
  content = content.replace(/hotel/g, 'restaurant');
  content = content.replace(/RoomsRequired/g, 'dishsRequired');
  content = content.replace(/roomsRequired/g, 'dishsRequired');
  content = content.replace(/RoomType/g, 'dishType');
  content = content.replace(/roomType/g, 'dishType');
  content = content.replace(/proposedRooms/g, 'proposedDishs');
  content = content.replace(/proposedRoomType/g, 'proposedDishType');
  content = content.replace(/Room/g, 'Table/Parcel');
  content = content.replace(/Rooms/g, 'Tables/Parcels');
  content = content.replace(/Stay Details/g, 'Reservation Details');
  
  // Update view modal to show selectedDishes
  const selectedDishesStr = `
                {selectedBooking.selectedDishes && selectedBooking.selectedDishes.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-gold/10">
                    <p className="text-xs font-bold text-maroon-darker mb-2">Selected Items</p>
                    <div className="space-y-2">
                      {selectedBooking.selectedDishes.map((dish, i) => (
                        <div key={i} className="flex justify-between items-center bg-white p-2 rounded-lg border border-gold/20">
                          <span className="text-sm font-bold text-maroon-darker">{dish.name}</span>
                          <div className="flex gap-4">
                            <span className="text-xs text-maroon-darker/70">Qty: {dish.quantity}</span>
                            <span className="text-sm font-bold text-gold">₹{dish.price * dish.quantity}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
`;
  
  // Insert selectedDishes just before specialRequests
  content = content.replace(/{selectedBooking\.specialRequests && \(/g, selectedDishesStr + '\n                {selectedBooking.specialRequests && (');
  
  fs.writeFileSync(dest, content);
  console.log(`Converted ${src} to ${dest}`);
};

// Admin Dashboard
convertFile(
  'd:\\React Project\\MandirSetu\\admin_dashboard\\src\\pages\\bookings\\HotelRequests.jsx',
  'd:\\React Project\\MandirSetu\\admin_dashboard\\src\\pages\\bookings\\RestaurantRequests.jsx'
);

// Staff Panel
convertFile(
  'd:\\React Project\\MandirSetu\\staff_panel\\src\\pages\\bookings\\HotelRequests.jsx',
  'd:\\React Project\\MandirSetu\\staff_panel\\src\\pages\\bookings\\RestaurantRequests.jsx'
);
