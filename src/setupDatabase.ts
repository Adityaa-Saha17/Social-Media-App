import mongoose from 'mongoose';
import { config } from '@root/config';
import Logger from 'bunyan';
import { redisConnection } from '@services/redis/redis.connection';

const log: Logger = config.createLogger('setupDatabase');

export default () => {
  let isConnected = false;
  const connect = () => {
    if (isConnected) return;
    mongoose
      .connect(`${config.DATABASE_URL}`)
      .then(() => {
        isConnected = true;
        log.info('Successfully Connected to Database');
        redisConnection.connect();
      })
      .catch((error) => {
        log.error('Error connecting to Database', error);
        return process.exit(1);
      });
  };
  connect();

  mongoose.connection.on('disconnected', () => {
    isConnected = false;
    log.warn('MongoDB Disconnected');
  });
};
