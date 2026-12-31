import { Body, Controller, Post, Get, Param, Inject } from '@nestjs/common';
import { OrdersService } from './orders.service.js';
import type { Cache } from 'cache-manager';
import { CACHE_MANAGER } from '@nestjs/cache-manager';

@Controller('orders')
export class OrdersController {
    constructor(
        private readonly ordersService: OrdersService,
        @Inject(CACHE_MANAGER) private cacheManager: Cache,
    ) { }

    @Post()
    async createOrder(@Body() dto: any) {
        return this.ordersService.createOrder(dto);
    }

    @Get(':id')
    async getOrder(@Param('id') id: string) {
        // Check Redis first
        const cached = await this.cacheManager.get(`order:${id}`);
        if (cached) {
            return {
                source: 'cache',
                data: cached,
            };
        }

        console.log("Cache...", cached);

        // Fallback — pretend to request from Orders Service (later we will improve this)
        const order = { id, status: 'unknown', cached: false };

        // Save to cache
        await this.cacheManager.set(`order:${id}`, order, 10_000);

        return {
            source: 'api',
            data: order,
        };
    }
}