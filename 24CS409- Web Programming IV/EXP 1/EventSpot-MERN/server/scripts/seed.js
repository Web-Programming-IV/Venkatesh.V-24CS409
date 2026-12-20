require('dotenv').config();
const connectDatabase = require('../src/config/database');
const Category = require('../src/models/Category');
const Event = require('../src/models/Event');

const categoryData = [
  { name: 'Music and Concerts', slug: 'music-concerts', icon: 'music' },
  { name: 'Sports', slug: 'sports', icon: 'trophy' },
  { name: 'Technology', slug: 'technology', icon: 'cpu' },
  { name: 'Education', slug: 'education', icon: 'graduation-cap' },
  { name: 'Food and Festivals', slug: 'food-festivals', icon: 'utensils' },
  { name: 'Workshops', slug: 'workshops', icon: 'hammer' },
  { name: 'Cultural Events', slug: 'cultural-events', icon: 'landmark' },
];

async function seed() {
  await connectDatabase();
  const categories = await Promise.all(categoryData.map((item) =>
    Category.findOneAndUpdate({ slug: item.slug }, item, { upsert: true, new: true }),
  ));
  if (await Event.countDocuments() === 0) {
    const future = (days) => new Date(Date.now() + days * 24 * 60 * 60 * 1000);
    await Event.insertMany([
      {
        title: 'Chennai Music Festival',
        description: 'An evening of live performances from local artists.',
        image_url: 'https://images.pexels.com/photos/1190297/pexels-photo-1190297.jpeg',
        start_at: future(30),
        venue: 'Island Grounds',
        address: 'Marina Beach Road',
        city: 'Chennai',
        latitude: 13.0644,
        longitude: 80.2835,
        organizer_name: 'EventSpot',
        seats_total: 250,
        seats_available: 250,
        is_featured: true,
        category_id: categories[0]._id,
      },
      {
        title: 'Tamil Nadu Tech Summit',
        description: 'Talks and workshops on modern software development.',
        image_url: 'https://images.pexels.com/photos/2774556/pexels-photo-2774556.jpeg',
        start_at: future(45),
        venue: 'CODISSIA Trade Fair Complex',
        city: 'Coimbatore',
        latitude: 11.0282,
        longitude: 77.0391,
        organizer_name: 'EventSpot',
        seats_total: 180,
        seats_available: 180,
        is_featured: true,
        category_id: categories[2]._id,
      },
      {
        title: 'City Half Marathon',
        description: 'A community race for runners of all experience levels.',
        image_url: 'https://images.pexels.com/photos/2526878/pexels-photo-2526878.jpeg',
        start_at: future(60),
        venue: 'Race Course',
        city: 'Madurai',
        latitude: 9.919,
        longitude: 78.1198,
        organizer_name: 'EventSpot',
        seats_total: 500,
        seats_available: 500,
        is_featured: false,
        category_id: categories[1]._id,
      },
    ]);
  }
  console.log('Seeded categories and sample events');
}

seed()
  .catch((error) => {
    console.error('Could not seed MongoDB:', error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    const mongoose = require('mongoose');
    await mongoose.disconnect();
  });
