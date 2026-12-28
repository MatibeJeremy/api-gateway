import { Injectable } from '@nestjs/common';
import { KafkaProducerService } from '../kafka/kafka-producer.service.js';

@Injectable()
export class OrdersService {
    constructor(private readonly kafkaProducer: KafkaProducerService) { }

    async createOrder(orderData: any) {
        await this.kafkaProducer.emit(process.env.ORDER_CREATED || 'undefined', orderData);

        return {
            status: 'queued',
            message: 'Order created event published to Kafka',
            order: orderData,
        };
    }
}