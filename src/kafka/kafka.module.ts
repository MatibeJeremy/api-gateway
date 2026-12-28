import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import {KafkaProducerService} from "./kafka-producer.service.js";

@Module({
    imports: [
        ClientsModule.register([
            {
                name: 'KAFKA_SERVICE',
                transport: Transport.KAFKA,
                options: {
                    client: {
                        brokers: [process.env.KAFKA_BROKER || 'localhost:9092'],
                    },
                    consumer: {
                        groupId: `${process.env.SERVICE_NAME}-producer`,
                    },
                },
            },
        ]),
    ],
    exports: [ClientsModule, KafkaProducerService],
    providers: [KafkaProducerService],
})
export class KafkaModule {}