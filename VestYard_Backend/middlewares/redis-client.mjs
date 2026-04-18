import { createClient } from 'redis';

const redisClient = createClient({
  url: process.env.REDIS_URL
  // url: 'redis://localhost:6379'
});

redisClient.on('error', (err) => console.error('Redis Error:', err));
redisClient.on('connect', () => console.log('Redis client connected'));
redisClient.on('ready', () => console.log('Redis client ready'));

await redisClient.connect()
  .then(() => console.log('Redis connection established'))
  .catch(err => console.error('Redis connection failed:', err));

export default redisClient;
