import { Injectable } from '@nestjs/common';
import { ReportService } from '../report/report.service';
import { LocationService } from '../location/location.service';
import { TrainingService } from '../training/training.service';
import { LocationQueryDto } from '../location/dto/location.dto';

@Injectable()
export class PublicService {
  constructor(
    private readonly reportService: ReportService,
    private readonly locationService: LocationService,
    private readonly trainingService: TrainingService,
  ) {}

  // 🔓 Districts
  async getDistricts() {
    return this.reportService.getDistricts();
  }

  // 🔓 Blocks
  async getBlocks(district_cd: number) {
    return this.reportService.getBlocks(district_cd);
  }

  // 🔓 Locations
  async getLocations(page: number, limit: number) {
    const query: LocationQueryDto = {
      page,
      limit,
    };
    return this.locationService.getAllLocations(query);
  }

  // 🔓 Trainings
  async getTrainings() {
    return this.trainingService.getAllTrainings();
  }
}
