import { motion } from 'framer-motion';
import PageHeroBanner from '../../components/PageHeroBanner';

export default function Gallery() {
  const galleryItems = [
    {
      id: 1,
      title: 'Majestic Temple View',
      description: 'Ancient temple architecture standing tall against the sky.',
      imageUrl: 'https://thumbs.dreamstime.com/b/view-majestic-temple-sri-draupadi-amman-cap-malheureux-mauritius-rivi-re-du-rempart-district-april-435375019.jpg',
      fullUrl: 'https://thumbs.dreamstime.com/b/view-majestic-temple-sri-draupadi-amman-cap-malheureux-mauritius-rivi-re-du-rempart-district-april-435375019.jpg'
    },
    {
      id: 2,
      title: 'Inside the Shrine',
      description: 'Peaceful and divine atmosphere with glowing oil lamps inside the main shrine.',
      imageUrl: 'https://t3.ftcdn.net/jpg/06/81/26/78/360_F_681267803_qTyCLGro0EjL0gOH2PS7Pxd2OA2qfW6V.jpg',
      fullUrl: 'https://t3.ftcdn.net/jpg/06/81/26/78/360_F_681267803_qTyCLGro0EjL0gOH2PS7Pxd2OA2qfW6V.jpg'
    },
    {
      id: 3,
      title: 'Spiritual Camps',
      description: 'Devotees resting at the beautiful riverside spiritual camps during the yatra.',
      imageUrl: 'https://images.unsplash.com/photo-1627894483216-2138af692e32?auto=format&fit=crop&q=80&w=800',
      fullUrl: 'https://images.unsplash.com/photo-1627894483216-2138af692e32?auto=format&fit=crop&q=100&w=2000'
    },
    {
      id: 4,
      title: 'Receiving Holy Prasad',
      description: 'Devotees gathering to receive the holy prasad after the morning rituals.',
      imageUrl: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSrnWoRNYD6Ahl-9C9KLaSGOzrjp8eGhlkiAA&s',
      fullUrl: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSrnWoRNYD6Ahl-9C9KLaSGOzrjp8eGhlkiAA&s'
    },
    {
      id: 5,
      title: 'Evening Aarti',
      description: 'Grand evening aarti at the holy river ghats, illuminated by fire.',
      imageUrl: 'https://res.cloudinary.com/purnesh/image/upload/w_1080,f_auto/eveningaartivaranasi.jpg',
      fullUrl: 'https://res.cloudinary.com/purnesh/image/upload/w_1080,f_auto/eveningaartivaranasi.jpg'
    },
    {
      id: 6,
      title: 'Pilgrim Trekking',
      description: 'Tourists and pilgrims trekking through the scenic mountains to reach the shrine.',
      imageUrl: 'https://cdn.trekthehimalayas.com/images/HomePageImages/Desktop/c744ba81-0637-435d-b91f-c638d9d32a78_Route.webp',
      fullUrl: 'https://cdn.trekthehimalayas.com/images/HomePageImages/Desktop/c744ba81-0637-435d-b91f-c638d9d32a78_Route.webp'
    },
  ];

  return (
    <div className="bg-premium min-h-screen text-maroon-darker font-sans pb-20">
      <PageHeroBanner
        imageSrc="https://images.unsplash.com/photo-1627894483216-2138af692e32?auto=format&fit=crop&q=80&w=2070"
        imageAlt="Gallery Hero Banner"
        mantra="॥ दिव्य दर्शन ॥"
        title="Photo Gallery"
        subtitle="Glimpses of temples, tourists, and holy rituals."
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16 mb-24">
        
        {/* Image Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10">
        {galleryItems.map((item, idx) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.45, delay: (idx % 3) * 0.1 }}
            whileHover={{ y: -8 }}
            className="group flex flex-col bg-premium border border-gold/25 rounded-3xl overflow-hidden shadow-sm hover:shadow-2xl hover:shadow-maroon/10 hover:border-gold/50 transition-all duration-500"
          >
            {/* Clickable Image via <a> tag */}
            <a 
              href={item.fullUrl} 
              target="_blank" 
              rel="noopener noreferrer" 
              className="relative h-72 overflow-hidden block cursor-pointer"
            >
              <img 
                src={item.imageUrl} 
                alt={item.title} 
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-maroon-darker/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex items-end justify-center pb-6">
                 <span className="text-gold font-serif font-bold tracking-wider uppercase border border-gold px-6 py-2 rounded-full backdrop-blur-sm transition-transform duration-500 translate-y-4 group-hover:translate-y-0">
                   View Full Image
                 </span>
              </div>
            </a>

            {/* Description */}
            <div className="p-8 flex-grow text-center">
              <h3 className="font-serif font-bold text-2xl text-maroon mb-3">{item.title}</h3>
              <p className="text-base text-maroon-darker/70 font-light leading-relaxed">
                {item.description}
              </p>
            </div>
          </motion.div>
        ))}
        </div>
      </div>
    </div>
  );
}
