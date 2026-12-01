import { SubjectController } from './subject.controller';
import { SubjectService } from './subject.service';

describe('SubjectController', () => {
  let controller: SubjectController;
  let service: jest.Mocked<SubjectService>;

  beforeEach(() => {
    service = {
      createSubject: jest.fn(),
      getAllSubjects: jest.fn(),
      getSubjectById: jest.fn(),
      getSubjectWithStats: jest.fn(),
      updateSubject: jest.fn(),
      deleteSubject: jest.fn(),
    } as unknown as jest.Mocked<SubjectService>;

    controller = new SubjectController(service);
  });

  it('delegates createSubject to service', async () => {
    const dto = {
      name: 'Financial Literacy',
      description: 'Basics of finance',
    };
    const expected = { id: 1, ...dto, created_at: new Date() };
    service.createSubject.mockResolvedValue(expected);

    const result = await controller.createSubject(dto);
    expect(result).toEqual(expected);
    expect(service.createSubject).toHaveBeenCalledWith(dto);
  });

  it('delegates getAllSubjects to service', async () => {
    service.getAllSubjects.mockResolvedValue([]);
    const result = await controller.getAllSubjects({});
    expect(result).toEqual([]);
    expect(service.getAllSubjects).toHaveBeenCalledWith({});
  });

  it('delegates getSubjectById to service', async () => {
    const subject = { id: 1, name: 'Financial Literacy' } as any;
    service.getSubjectById.mockResolvedValue(subject);

    const result = await controller.getSubjectById(1);
    expect(result).toEqual(subject);
    expect(service.getSubjectById).toHaveBeenCalledWith(1);
  });

  it('delegates getSubjectWithStats to service', async () => {
    const stats = {
      id: 1,
      name: 'Financial Literacy',
      total_trainings: 5,
    } as any;
    service.getSubjectWithStats.mockResolvedValue(stats);

    const result = await controller.getSubjectWithStats(1);
    expect(result).toEqual(stats);
    expect(service.getSubjectWithStats).toHaveBeenCalledWith(1);
  });

  it('delegates updateSubject to service', async () => {
    const dto = { name: 'Advanced Finance' };
    const updated = { id: 1, name: 'Advanced Finance' } as any;
    service.updateSubject.mockResolvedValue(updated);

    const result = await controller.updateSubject(1, dto);
    expect(result).toEqual(updated);
    expect(service.updateSubject).toHaveBeenCalledWith(1, dto);
  });

  it('delegates deleteSubject to service', async () => {
    service.deleteSubject.mockResolvedValue(undefined);
    await expect(controller.deleteSubject(1)).resolves.toBeUndefined();
    expect(service.deleteSubject).toHaveBeenCalledWith(1);
  });
});
