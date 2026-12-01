import { TrainerController } from './trainer.controller';
import { TrainerService } from './trainer.service';
import { BadRequestException } from '@nestjs/common';

describe('TrainerController', () => {
  let controller: TrainerController;
  let service: jest.Mocked<TrainerService>;

  beforeEach(() => {
    service = {
      createTrainerWithImage: jest.fn(),
      getAllTrainers: jest.fn(),
      getTrainerById: jest.fn(),
      updateTrainer: jest.fn(),
      deleteTrainer: jest.fn(),
      uploadTrainerPhoto: jest.fn(),
    } as unknown as jest.Mocked<TrainerService>;

    controller = new TrainerController(service);
  });

  it('delegates createTrainer to service', async () => {
    const dto = { name: 'Rahul Sharma', phone: '9876543210' };
    const expected = {
      id: 1,
      ...dto,
      bio: null,
      email: null,
      profile_image_url: null,
      created_at: new Date(),
    };
    service.createTrainerWithImage.mockResolvedValue(expected);

    const result = await controller.createTrainer(dto as any);
    expect(result).toEqual(expected);
    expect(service.createTrainerWithImage).toHaveBeenCalledWith(dto, undefined);
  });

  it('delegates getAllTrainers to service', async () => {
    const query = { search: 'Rahul', page: 1, limit: 10 };
    service.getAllTrainers.mockResolvedValue([]);

    const result = await controller.getAllTrainers(query);
    expect(result).toEqual([]);
    expect(service.getAllTrainers).toHaveBeenCalledWith(query);
  });

  it('delegates getTrainerById to service', async () => {
    const trainer = { id: 1, name: 'Rahul' } as any;
    service.getTrainerById.mockResolvedValue(trainer);

    const result = await controller.getTrainerById(1);
    expect(result).toEqual(trainer);
    expect(service.getTrainerById).toHaveBeenCalledWith(1);
  });

  it('delegates updateTrainer to service', async () => {
    const dto = { name: 'Rahul S' };
    const updated = { id: 1, name: 'Rahul S' } as any;
    service.updateTrainer.mockResolvedValue(updated);

    const result = await controller.updateTrainer(1, dto);
    expect(result).toEqual(updated);
    expect(service.updateTrainer).toHaveBeenCalledWith(1, dto);
  });

  it('delegates deleteTrainer to service', async () => {
    service.deleteTrainer.mockResolvedValue(undefined);

    await expect(controller.deleteTrainer(1)).resolves.toBeUndefined();
    expect(service.deleteTrainer).toHaveBeenCalledWith(1);
  });

  it('handles uploadTrainerPhoto with image', async () => {
    const file = { originalname: 'photo.jpg' } as Express.Multer.File;
    const uploadRes = {
      file_url: 'http://localhost/uploads/trainer/photo.jpg',
      file_name: 'photo.jpg',
      file_size: 1024,
      file_type: 'image/jpeg',
      reference_id: 1,
      type: 'trainer' as const,
      uploaded_at: new Date(),
    };
    service.uploadTrainerPhoto.mockResolvedValue(uploadRes);

    const result = await controller.uploadTrainerPhoto(1, file);
    expect(result).toEqual(uploadRes);
    expect(service.uploadTrainerPhoto).toHaveBeenCalledWith(1, file);
  });

  it('rejects uploadTrainerPhoto when image file is missing', async () => {
    await expect(
      controller.uploadTrainerPhoto(1, undefined as any),
    ).rejects.toBeInstanceOf(BadRequestException);
  });
});
