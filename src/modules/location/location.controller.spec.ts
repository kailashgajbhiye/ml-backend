import { LocationController } from './location.controller';
import { LocationService } from './location.service';

describe('LocationController', () => {
  let controller: LocationController;
  let service: jest.Mocked<LocationService>;

  beforeEach(() => {
    service = {
      createLocation: jest.fn(),
      getAllLocations: jest.fn(),
      getLocationById: jest.fn(),
      getLocationWithStats: jest.fn(),
      updateLocation: jest.fn(),
      deleteLocation: jest.fn(),
    } as unknown as jest.Mocked<LocationService>;

    controller = new LocationController(service);
  });

  it('delegates createLocation to service', async () => {
    const dto = {
      village: 'Chingali',
      block: 'Khairagarh',
      district: 'Khairagarh',
    };
    const expected = { id: 1, ...dto, created_at: new Date() } as any;
    service.createLocation.mockResolvedValue(expected);

    const result = await controller.createLocation(dto as any);
    expect(result).toEqual(expected);
    expect(service.createLocation).toHaveBeenCalledWith(dto);
  });

  it('delegates getAllLocations to service', async () => {
    service.getAllLocations.mockResolvedValue([]);
    const result = await controller.getAllLocations({});
    expect(result).toEqual([]);
    expect(service.getAllLocations).toHaveBeenCalledWith({});
  });

  it('delegates getLocationById to service', async () => {
    const loc = { id: 1, village: 'Chingali' } as any;
    service.getLocationById.mockResolvedValue(loc);

    const result = await controller.getLocationById(1);
    expect(result).toEqual(loc);
    expect(service.getLocationById).toHaveBeenCalledWith(1);
  });

  it('delegates getLocationWithStats to service', async () => {
    const stats = { id: 1, village: 'Chingali', total_trainings: 3 } as any;
    service.getLocationWithStats.mockResolvedValue(stats);

    const result = await controller.getLocationWithStats(1);
    expect(result).toEqual(stats);
    expect(service.getLocationWithStats).toHaveBeenCalledWith(1);
  });

  it('delegates updateLocation to service', async () => {
    const dto = { village: 'Chingali New' };
    const updated = { id: 1, village: 'Chingali New' } as any;
    service.updateLocation.mockResolvedValue(updated);

    const result = await controller.updateLocation(1, dto);
    expect(result).toEqual(updated);
    expect(service.updateLocation).toHaveBeenCalledWith(1, dto);
  });

  it('delegates deleteLocation to service', async () => {
    service.deleteLocation.mockResolvedValue(undefined);
    await expect(controller.deleteLocation(1)).resolves.toBeUndefined();
    expect(service.deleteLocation).toHaveBeenCalledWith(1);
  });
});
