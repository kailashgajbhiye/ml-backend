import { ParticipantController } from './participant.controller';
import { ParticipantService } from './participant.service';

describe('ParticipantController', () => {
  let controller: ParticipantController;
  let service: jest.Mocked<ParticipantService>;

  beforeEach(() => {
    service = {
      createParticipant: jest.fn(),
      getAllParticipants: jest.fn(),
      getParticipantById: jest.fn(),
      getParticipantWithTrainingDetails: jest.fn(),
      updateParticipant: jest.fn(),
      deleteParticipant: jest.fn(),
    } as unknown as jest.Mocked<ParticipantService>;

    controller = new ParticipantController(service);
  });

  it('delegates createParticipant to service', async () => {
    const dto = { training_id: 1, name: 'Dasmal Sahu', phone: '9876543210' };
    const expected = { id: 1, ...dto, created_at: new Date() } as any;
    service.createParticipant.mockResolvedValue(expected);

    const result = await controller.createParticipant(dto as any);
    expect(result).toEqual(expected);
    expect(service.createParticipant).toHaveBeenCalledWith(dto);
  });

  it('delegates getAllParticipants to service', async () => {
    service.getAllParticipants.mockResolvedValue([]);
    const result = await controller.getAllParticipants({});
    expect(result).toEqual([]);
    expect(service.getAllParticipants).toHaveBeenCalledWith({});
  });

  it('delegates getParticipantById to service', async () => {
    const part = { id: 1, name: 'Dasmal Sahu' } as any;
    service.getParticipantById.mockResolvedValue(part);

    const result = await controller.getParticipantById(1);
    expect(result).toEqual(part);
    expect(service.getParticipantById).toHaveBeenCalledWith(1);
  });

  it('delegates getParticipantWithTrainingDetails to service', async () => {
    const details = { id: 1, name: 'Dasmal Sahu', training_details: {} } as any;
    service.getParticipantWithTrainingDetails.mockResolvedValue(details);

    const result = await controller.getParticipantWithTrainingDetails(1);
    expect(result).toEqual(details);
    expect(service.getParticipantWithTrainingDetails).toHaveBeenCalledWith(1);
  });

  it('delegates updateParticipant to service', async () => {
    const dto = { age: 26 };
    const updated = { id: 1, age: 26 } as any;
    service.updateParticipant.mockResolvedValue(updated);

    const result = await controller.updateParticipant(1, dto as any);
    expect(result).toEqual(updated);
    expect(service.updateParticipant).toHaveBeenCalledWith(1, dto);
  });

  it('delegates deleteParticipant to service', async () => {
    service.deleteParticipant.mockResolvedValue(undefined);
    await expect(controller.deleteParticipant(1)).resolves.toBeUndefined();
    expect(service.deleteParticipant).toHaveBeenCalledWith(1);
  });
});
