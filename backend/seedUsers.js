import Models from './models/Models.js';
import { faker } from '@faker-js/faker';
import bcrypt from 'bcryptjs';

export async function seedUsersIfNeeded() {
  try {
    const existingUsers = await Models.User.all();
    console.log(`📊 Current user count: ${existingUsers.length}`);
    
    if (existingUsers.length >= 500) {
      console.log(`✅ Already have ${existingUsers.length} users. No seeding needed.`);
      return;
    }
    
    const needed = 500 - existingUsers.length;
    console.log(`📝 Creating ${needed} new users with profiles...`);
    
    // Create locations first
    const locationData = [
      { city: 'New York', country: 'USA', lat: 40.7128, lng: -74.0060 },
      { city: 'London', country: 'UK', lat: 51.5074, lng: -0.1278 },
      { city: 'Paris', country: 'France', lat: 48.8566, lng: 2.3522 },
      { city: 'Tokyo', country: 'Japan', lat: 35.6895, lng: 139.6917 },
      { city: 'Berlin', country: 'Germany', lat: 52.5200, lng: 13.4050 },
      { city: 'Madrid', country: 'Spain', lat: 40.4168, lng: -3.7038 },
      { city: 'Rome', country: 'Italy', lat: 41.9028, lng: 12.4964 },
      { city: 'Toronto', country: 'Canada', lat: 43.6532, lng: -79.3832 },
      { city: 'Sydney', country: 'Australia', lat: -33.8688, lng: 151.2093 },
      { city: 'Amsterdam', country: 'Netherlands', lat: 52.3676, lng: 4.9041 }
    ];
    
    // Get all existing locations or create new ones
    const locationIds = [];
    for (const loc of locationData) {
      // Try to find existing location by city and country
      const allLocations = await Models.Location.all();
      let existingLocation = allLocations.find(l => l.city === loc.city && l.country === loc.country);
      
      if (!existingLocation) {
        existingLocation = await Models.Location.create({
          city: loc.city,
          country: loc.country,
          latitude: loc.lat,
          longitude: loc.lng
        });
        console.log(`   📍 Created location: ${loc.city}, ${loc.country}`);
      }
      locationIds.push(existingLocation.id);
    }
    
    const tagsList = ['Music', 'Sports', 'Travel', 'Cooking', 'Photography', 'Dancing', 'Reading', 'Gaming', 'Movies', 'Hiking', 'Yoga', 'Art', 'Fashion', 'Technology', 'Food'];
    const genders = ['male', 'female', 'other'];
    const preferences = ['male', 'female', 'both'];
    
    let created = 0;
    for (let i = 0; i < needed; i++) {
      try {
        const firstName = faker.person.firstName();
        const lastName = faker.person.lastName();
        const username = faker.internet.userName({ firstName, lastName }).toLowerCase();
        const email = faker.internet.email({ firstName, lastName });
        
        // Generate random tags for profile interests
        const numTags = Math.floor(Math.random() * 4) + 3;
        const userTags = [];
        for (let t = 0; t < numTags; t++) {
          const randomTag = tagsList[Math.floor(Math.random() * tagsList.length)];
          if (!userTags.includes(randomTag)) {
            userTags.push(randomTag);
          }
        }
        
        const gender = genders[Math.floor(Math.random() * genders.length)];
        const preference = preferences[Math.floor(Math.random() * preferences.length)];
        const age = faker.number.int({ min: 18, max: 80 });
        const genderNum = i % 2 === 0 ? 'men' : 'women';
        const photoNum = (i % 100) + 1;
        const iconUrl = `https://randomuser.me/api/portraits/${genderNum}/${photoNum}.jpg`;
        const biography = faker.lorem.paragraph();
        
        // Get random location ID
        const randomLocationId = locationIds[Math.floor(Math.random() * locationIds.length)];
        
        // Create user with ONLY fields that exist in User model
        const user = await Models.User.create({
          username: username,
          email: email,
          password: bcrypt.hashSync('password123', 10),
          firstname: firstName,
          lastname: lastName,
          icon: iconUrl,
          is_active: true,
          isprofilecomplete: true,
          age: age,
          is_hidden: false,
          location: randomLocationId,
          peerjsid: faker.string.uuid(),
          socketid: null,
          last_seen: new Date(),
          verification_code: Math.floor(100000 + Math.random() * 900000).toString(),
          verification_code_expires: new Date(Date.now() + 24 * 60 * 60 * 1000),
          is_verified: true,
          reset_token: null,
          reset_token_expires: null
        });
        
        if (created % 50 === 0) {
          console.log(`   📊 Progress: ${created}/${needed} users created`);
        }
        
        // Create profile with ONLY fields that exist in Profile model
        if (Models.Profile) {
          try {
            const profile = await Models.Profile.create({
              age: age,
              photos: JSON.stringify([iconUrl]),
              biography: biography,
              email: email,
              firstName: firstName,
              lastName: lastName,
              preferences: preference,
              gender: gender,
              interests: JSON.stringify(userTags),
              icon: iconUrl,
              profileviews: 0,
              ProfileLikes: 0,
              famerating: faker.number.int({ min: 0, max: 100 })
            });
          } catch (profileErr) {
            // Profile might already exist, ignore
            if (!profileErr.message.includes('duplicate')) {
              console.log(`   ⚠️ Profile creation warning:`, profileErr.message);
            }
          }
        }
        
        created++;
        
      } catch (err) {
        console.error('Error creating user:', err.message);
      }
    }
    
    const finalCount = await (await Models.User.all()).length;
    const profileCount = Models.Profile ? (await Models.Profile.all()).length : 0;
    console.log(`✅ Seeding complete!`);
    console.log(`   📊 Total users: ${finalCount}`);
    console.log(`   📊 Total profiles: ${profileCount}`);
    console.log(`🔑 Login with any email and password: password123`);
    
  } catch (error) {
    console.error('❌ Error seeding users:', error);
  }
}
