import { Module } from '@nestjs/common';
import { OrdersController } from './orders.controller.js';
import { OrdersService } from './orders.service.js';
import {KafkaModule} from "../kafka/kafka.module.js";

@Module({
    controllers: [OrdersController],
    providers: [OrdersService],
    imports: [KafkaModule]
})
export class OrdersModule {}