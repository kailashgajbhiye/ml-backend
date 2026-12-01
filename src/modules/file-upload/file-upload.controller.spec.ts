import { FileUploadController } from './file-upload.controller';
import { FileUploadService } from './file-upload.service';

describe('FileUploadController', () => {
  let controller: FileUploadController;
  let service: jest.Mocked<FileUploadService>;

  beforeEach(() => {
    service = {
      uploadFile: jest.fn(),
      uploadMultipleFiles: jest.fn(),
      getFile: jest.fn(),
      deleteFile: jest.fn(),
    } as unknown as jest.Mocked<FileUploadService>;

    controller = new FileUploadController(service);
  });

  it('delegates uploadSingleFile to service', async () => {
    const file = { originalname: 'test.png' } as Express.Multer.File;
    const dto = { type: 'trainer' as const };
    const uploadRes = {
      file_url: 'http://localhost/uploads/trainer/test.png',
      file_name: 'test.png',
      file_size: 100,
      file_type: 'image/png',
      uploaded_at: new Date(),
    };
    service.uploadFile.mockResolvedValue(uploadRes);

    const result = await controller.uploadSingleFile(file, dto);
    expect(result).toEqual(uploadRes);
    expect(service.uploadFile).toHaveBeenCalledWith(file, dto);
  });

  it('delegates uploadMultipleFiles to service', async () => {
    const files = [{ originalname: 'test.png' }] as Express.Multer.File[];
    const dto = { type: 'trainer' as const };
    service.uploadMultipleFiles.mockResolvedValue([]);

    const result = await controller.uploadMultipleFiles(files, dto);
    expect(result).toEqual([]);
    expect(service.uploadMultipleFiles).toHaveBeenCalledWith(files, dto);
  });

  it('delegates deleteFile to service', async () => {
    service.deleteFile.mockResolvedValue(undefined);
    const result = await controller.deleteFile(
      'http://localhost/uploads/trainer/test.png',
    );
    expect(result).toEqual({ message: 'File deleted successfully' });
    expect(service.deleteFile).toHaveBeenCalledWith(
      'http://localhost/uploads/trainer/test.png',
    );
  });

  it('handles downloadFile with response headers', async () => {
    const buffer = Buffer.from('file-content');
    service.getFile.mockResolvedValue(buffer);

    const res = {
      set: jest.fn(),
      send: jest.fn(),
    } as any;

    await controller.downloadFile('sample.png', res);
    expect(service.getFile).toHaveBeenCalledWith('sample.png');
    expect(res.set).toHaveBeenCalledWith({
      'Content-Type': 'application/octet-stream',
      'Content-Disposition': 'attachment; filename="sample.png"',
      'Content-Length': buffer.length,
    });
    expect(res.send).toHaveBeenCalledWith(buffer);
  });
});
