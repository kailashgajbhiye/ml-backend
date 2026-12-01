import { TrainingController } from './training.controller';
import { TrainingService } from './training.service';

describe('TrainingController', () => {
  let controller: TrainingController;
  let service: jest.Mocked<TrainingService>;

  beforeEach(() => {
    service = {
      createTraining: jest.fn(),
      getAllTrainings: jest.fn(),
      getTrainingById: jest.fn(),
      getTrainingWithDetails: jest.fn(),
      updateTraining: jest.fn(),
      deleteTraining: jest.fn(),
    } as unknown as jest.Mocked<TrainingService>;

    controller = new TrainingController(service);
  });

  it('delegates createTraining to service', async () => {
    const dto = {
      trainer_id: 1,
      subject_id: 1,
      location_id: 1,
      start_date: '2025-06-27T09:00:00Z',
    };
    const expected = { id: 1, ...dto, created_at: new Date() } as any;
    service.createTraining.mockResolvedValue(expected);

    const result = await controller.createTraining(dto as any);
    expect(result).toEqual(expected);
    expect(service.createTraining).toHaveBeenCalledWith(dto);
  });

  it('delegates getAllTrainings to service', async () => {
    service.getAllTrainings.mockResolvedValue([]);
    const result = await controller.getAllTrainings({});
    expect(result).toEqual([]);
    expect(service.getAllTrainings).toHaveBeenCalledWith({});
  });

  it('delegates getTrainingById to service', async () => {
    const training = { id: 1, trainer_id: 1 } as any;
    service.getTrainingById.mockResolvedValue(training);

    const result = await controller.getTrainingById(1);
    expect(result).toEqual(training);
    expect(service.getTrainingById).toHaveBeenCalledWith(1);
  });

  it('delegates getTrainingWithDetails to service', async () => {
    const details = { id: 1, trainer_name: 'John' } as any;
    service.getTrainingWithDetails.mockResolvedValue(details);

    const result = await controller.getTrainingWithDetails(1);
    expect(result).toEqual(details);
    expect(service.getTrainingWithDetails).toHaveBeenCalledWith(1);
  });

  it('delegates updateTraining to service', async () => {
    const dto = { max_participants: 60 };
    const updated = { id: 1, max_participants: 60 } as any;
    service.updateTraining.mockResolvedValue(updated);

    const result = await controller.updateTraining(1, dto as any);
    expect(result).toEqual(updated);
    expect(service.updateTraining).toHaveBeenCalledWith(1, dto);
  });

  it('delegates deleteTraining to service', async () => {
    service.deleteTraining.mockResolvedValue(undefined);
    await expect(controller.deleteTraining(1)).resolves.toBeUndefined();
    expect(service.deleteTraining).toHaveBeenCalledWith(1);
  });
});
