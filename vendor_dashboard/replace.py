import os

replacements = [
    ('partner/hotel/rooms', 'partner/vendor/products'),
    ('partner/hotel/bookings', 'partner/vendor/orders'),
    ('partner/hotel/dashboard-stats', 'partner/vendor/dashboard-stats'),
    ('partner/hotel/my-hotel', 'partner/vendor/profile'),
    ('partner/hotel', 'partner/vendor'),
    ('hotel_partner', 'vendor_partner'),
    ('Hotel Partner', 'Vendor Partner'),
    ('Hotel Name', 'Shop Name'),
    ('My Hotel Profile', 'My Vendor Profile'),
    ('hotel', 'vendor'),
    ('Hotel', 'Vendor'),
    ('rooms', 'products'),
    ('room', 'product'),
    ('Rooms', 'Products'),
    ('Room', 'Product'),
    ('bookings', 'orders'),
    ('booking', 'order'),
    ('Bookings', 'Orders'),
    ('Booking', 'Order'),
    ('Bookings.jsx', 'Orders.jsx'),
    ('RoomsList.jsx', 'ProductsList.jsx')
]

def replace_in_file(filepath):
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()
    
    original_content = content
    for old, new in replacements:
        content = content.replace(old, new)
        
    if content != original_content:
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(content)
        print(f"Updated {filepath}")

for root, _, files in os.walk('src'):
    for file in files:
        if file.endswith(('.jsx', '.js', '.css', '.html')):
            replace_in_file(os.path.join(root, file))

print("Done")
