import { BadRequestException } from '@nestjs/common';
import { FileUploadService } from './file-upload.service';
import { dbPool } from '../../database/db.pool';

jest.mock('../../database/db.pool', () => ({
  dbPool: { query: jest.fn() },
}));

describe('FileUploadService path validation & photo upload', () => {
  const service = new FileUploadService();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('rejects path traversal when downloading a file', async () => {
    await expect(service.getFile('../.env')).rejects.toBeInstanceOf(
      BadRequestException,
    );
    await expect(service.getFile('..\\.env')).rejects.toBeInstanceOf(
      BadRequestException,
    );
  });

  it('refuses to delete URLs from another origin', async () => {
    await expect(
      service.deleteFile('https://other.example/uploads/photo.png'),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('refuses URLs outside the uploads directory', async () => {
    await expect(
      service.deleteFile('http://localhost:6062/api/admin/1'),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('rejects upload when no file is provided', async () => {
    await expect(
      service.uploadFile(null as any, { type: 'trainer' }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('rejects upload when file type is not allowed', async () => {
    const invalidFile = {
      originalname: 'script.exe',
      mimetype: 'application/x-msdownload',
      size: 1024,
      buffer: Buffer.from('MZ...'),
    } as Express.Multer.File;

    await expect(
      service.uploadFile(invalidFile, { type: 'trainer' }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('rejects upload when type is not allowed', async () => {
    const validFile = {
      originalname: 'photo.jpg',
      mimetype: 'image/jpeg',
      size: 100,
      buffer: Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46]),
    } as Express.Multer.File;

    await expect(
      service.uploadFile(validFile, { type: 'unsupported_type' as any }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('successfully uploads a valid photo file', async () => {
    const validJpg = Buffer.from([
      0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46,
    ]);
    const file = {
      originalname: 'sample.jpg',
      mimetype: 'image/jpeg',
      size: validJpg.length,
      buffer: validJpg,
    } as Express.Multer.File;

    const result = await service.uploadFile(file, { type: 'trainer' });
    expect(result.file_name).toContain('trainer_sample');
    expect(result.file_type).toBe('image/jpeg');
    expect(result.file_url).toContain('/uploads/trainer/');
  });

  it('saves training_center photo upload reference to database', async () => {
    jest.mocked(dbPool.query).mockResolvedValueOnce({ rows: [] } as never);

    const validJpg = Buffer.from([
      0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46,
    ]);
    const file = {
      originalname: 'center.jpg',
      mimetype: 'image/jpeg',
      size: validJpg.length,
      buffer: validJpg,
    } as Express.Multer.File;

    const result = await service.uploadFile(file, {
      type: 'training_center',
      reference_id: 10,
    });
    expect(result.file_url).toContain('/uploads/training/');
    expect(dbPool.query).toHaveBeenCalledWith(
      expect.stringContaining('INSERT INTO training_center_photos'),
      expect.arrayContaining([10, result.file_url]),
    );
  });

  it('rejects uploading multiple files exceeding max count limit', async () => {
    const validJpg = Buffer.from([
      0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46,
    ]);
    const file = {
      originalname: 'pic.jpg',
      mimetype: 'image/jpeg',
      size: validJpg.length,
      buffer: validJpg,
    } as Express.Multer.File;

    const files = Array(11).fill(file);
    await expect(
      service.uploadMultipleFiles(files, { type: 'trainer' }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });
});
