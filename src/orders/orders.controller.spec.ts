import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Test } from '@nestjs/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { OrdersController } from './orders.controller.js';
import { OrdersService } from './orders.service.js';

describe('OrdersController', () => {
  let controller: OrdersController;

  const ordersServiceMock = {
    createOrder: vi.fn(),
  };

  const cacheManagerMock = {
    get: vi.fn(),
    set: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    const moduleRef = await Test.createTestingModule({
      controllers: [OrdersController],
      providers: [
        { provide: OrdersService, useValue: ordersServiceMock },
        { provide: CACHE_MANAGER, useValue: cacheManagerMock },
      ],
    }).compile();

    controller = moduleRef.get<OrdersController>(OrdersController);
  });

  describe('createOrder', () => {
    it('delegates to OrdersService.createOrder with the request body', async () => {
      const dto = { itemId: 'sku-1', quantity: 2 };
      const expected = { id: 'ord-100', ...dto };
      ordersServiceMock.createOrder.mockResolvedValue(expected);

      const result = await controller.createOrder(dto);

      expect(ordersServiceMock.createOrder).toHaveBeenCalledTimes(1);
      expect(ordersServiceMock.createOrder).toHaveBeenCalledWith(dto);
      expect(result).toEqual(expected);
    });
  });

  describe('getOrder', () => {
    it('returns cached data without calling set when a cache hit occurs', async () => {
      const cachedOrder = { id: '42', status: 'paid', cached: true };
      cacheManagerMock.get.mockResolvedValue(cachedOrder);

      const result = await controller.getOrder('42');

      expect(cacheManagerMock.get).toHaveBeenCalledWith('order:42');
      expect(cacheManagerMock.set).not.toHaveBeenCalled();
      expect(result).toEqual({
        source: 'cache',
        data: cachedOrder,
      });
    });

    it('falls back, caches for 10_000ms, and returns source: api on cache miss', async () => {
      cacheManagerMock.get.mockResolvedValue(undefined);
      cacheManagerMock.set.mockResolvedValue(undefined);
      const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});

      const expectedOrder = { id: '42', status: 'unknown', cached: false };
      const result = await controller.getOrder('42');

      expect(cacheManagerMock.get).toHaveBeenCalledWith('order:42');
      expect(logSpy).toHaveBeenCalledWith('Caching order 42 for 10 seconds');
      expect(cacheManagerMock.set).toHaveBeenCalledWith(
        'order:42',
        expectedOrder,
        10_000,
      );
      expect(result).toEqual({
        source: 'api',
        data: expectedOrder,
      });

      logSpy.mockRestore();
    });
  });
});
