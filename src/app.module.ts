import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { CacheModule } from '@nestjs/cache-manager';
import { createKeyv } from '@keyv/redis';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { KafkaModule } from './kafka/kafka.module.js';
import { OrdersModule } from './orders/orders.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    CacheModule.registerAsync({
      isGlobal: true,
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const host = config.get<string>('REDIS_HOST') ?? '127.0.0.1';
        const port = config.get<string>('REDIS_PORT') ?? '6379';
        const keyv = createKeyv(`redis://${host}:${port}`);

        keyv.on('error', (err) => {
          console.error('[Keyv Redis error]', err);
        });

        return {
          stores: [keyv],
          ttl: 50000,
        };
      },
    }),
    KafkaModule,
    OrdersModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
