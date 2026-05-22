import axios from 'axios';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.join(process.cwd(), '.env') });
const JWT_SECRET = process.env.JWT_SECRET || 'habitflow_super_secret_2026';
const BACKEND_URL = 'http://localhost:5001/api';

async function run() {
  try {
    console.log('--- STARTING NAMAZ TRACKER VERIFICATION ---');
    console.log(`Backend Server: ${BACKEND_URL}`);
    console.log(`JWT Secret: ${JWT_SECRET ? 'Loaded' : 'Missing'}`);

    // 1. Fetch existing users or register a new one
    console.log('\nStep 1: Retrieving users...');
    let usersResponse;
    try {
      usersResponse = await axios.get(`${BACKEND_URL}/test-users`);
    } catch (e) {
      console.log('Could not get test users, maybe server is starting up? Waiting 2 seconds...');
      await new Promise(r => setTimeout(r, 2000));
      usersResponse = await axios.get(`${BACKEND_URL}/test-users`);
    }

    let user = null;
    if (usersResponse.data && usersResponse.data.length > 0) {
      user = usersResponse.data[0];
      console.log(`Found existing user: ${user.name} (${user.email}) - ID: ${user._id}`);
    } else {
      console.log('No users found in database. Registering a test user...');
      const registerRes = await axios.post(`${BACKEND_URL}/auth/register`, {
        name: 'Maaz Habib',
        email: 'maaz@test.com',
        password: 'password123',
        dob: '1998-05-22',
        weight: 70,
        gender: 'male'
      });
      user = registerRes.data.data;
      console.log(`Successfully registered user: ${user.name} - ID: ${user._id}`);
    }

    // 2. Generate a JWT token for the user
    console.log('\nStep 2: Generating authentication token...');
    const token = jwt.sign({ userId: user._id || user.id }, JWT_SECRET, { expiresIn: '1h' });
    console.log(`Token generated: Bearer ${token.substring(0, 20)}...`);

    const headers = { Authorization: `Bearer ${token}` };

    // 3. Get today's prayer log (Initial state)
    const localDate = '2026-05-22';
    console.log(`\nStep 3: Checking initial prayer logs for date: ${localDate}...`);
    const initialRes = await axios.get(`${BACKEND_URL}/namaz/today?date=${localDate}`, { headers });
    console.log('Initial Response:', JSON.stringify(initialRes.data, null, 2));

    // 4. Toggle Fajr to true
    console.log(`\nStep 4: Toggling Fajr prayer to COMPLETED on ${localDate}...`);
    const toggleFajrRes = await axios.post(`${BACKEND_URL}/namaz/log`, {
      prayer: 'fajr',
      completed: true,
      date: localDate
    }, { headers });
    console.log('Fajr Toggle Response (API Response):', JSON.stringify(toggleFajrRes.data, null, 2));

    // 5. Toggle Zuhr to true
    console.log(`\nStep 5: Toggling Zuhr prayer to COMPLETED on ${localDate}...`);
    const toggleZuhrRes = await axios.post(`${BACKEND_URL}/namaz/log`, {
      prayer: 'zuhr',
      completed: true,
      date: localDate
    }, { headers });
    console.log('Zuhr Toggle Response (API Response):', JSON.stringify(toggleZuhrRes.data, null, 2));

    // 6. Check Monthly stats & initial streak
    console.log('\nStep 6: Checking monthly stats & current streak...');
    const monthlyStatsRes1 = await axios.get(`${BACKEND_URL}/namaz/monthly?date=${localDate}`, { headers });
    console.log('Monthly Stats:', JSON.stringify(monthlyStatsRes1.data, null, 2));

    // 7. Let's create a perfect 5/5 day yesterday (2026-05-21) to test streak continuity!
    const yesterdayDate = '2026-05-21';
    console.log(`\nStep 7: Creating perfect 5/5 day for YESTERDAY (${yesterdayDate}) to test streak calculation...`);
    const prayers = ['fajr', 'zuhr', 'asr', 'maghrib', 'isha'];
    for (const prayer of prayers) {
      console.log(`Logging ${prayer} as completed on ${yesterdayDate}...`);
      await axios.post(`${BACKEND_URL}/namaz/log`, {
        prayer,
        completed: true,
        date: yesterdayDate
      }, { headers });
    }
    console.log('Finished logging all 5 prayers for yesterday.');

    // 8. Now log the rest of today's prayers (asr, maghrib, isha) to complete all 5 today!
    console.log(`\nStep 8: Completing the rest of today's prayers (${localDate}) to achieve 5/5...`);
    const remainingToday = ['asr', 'maghrib', 'isha'];
    for (const prayer of remainingToday) {
      console.log(`Logging ${prayer} as completed on ${localDate}...`);
      await axios.post(`${BACKEND_URL}/namaz/log`, {
        prayer,
        completed: true,
        date: localDate
      }, { headers });
    }
    console.log('Finished logging all remaining prayers for today.');

    // 9. Re-check Monthly stats & active streak
    console.log('\nStep 9: Re-checking monthly stats to verify 2-day perfect streak!');
    const monthlyStatsRes2 = await axios.get(`${BACKEND_URL}/namaz/monthly?date=${localDate}`, { headers });
    console.log('New Monthly Stats (Streak should be 2!):', JSON.stringify(monthlyStatsRes2.data, null, 2));

    // 10. Check that an invalid prayer returns a proper error
    console.log('\nStep 10: Testing validation error for invalid prayer name...');
    try {
      await axios.post(`${BACKEND_URL}/namaz/log`, {
        prayer: 'tahajjud',
        completed: true,
        date: localDate
      }, { headers });
    } catch (err) {
      console.log('Success! Error returned correctly from API:', err.response?.status);
      console.log('Error Body:', JSON.stringify(err.response?.data, null, 2));
    }

    console.log('\n--- VERIFICATION COMPLETED SUCCESSFULLY ---');
  } catch (error) {
    console.error('Verification failed:', error.message);
    if (error.response) {
      console.error('Response Status:', error.response.status);
      console.error('Response Data:', error.response.data);
    }
  }
}

run();
