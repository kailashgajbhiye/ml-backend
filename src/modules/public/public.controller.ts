import { Controller, Get, Query } from '@nestjs/common';
import { PublicService } from './public.service';

@Controller('public')
export class PublicController {
  constructor(private readonly publicService: PublicService) {}

  // 🔓 Public Districts
  @Get('districts')
  async getDistricts() {
    return this.publicService.getDistricts();
  }

  // 🔓 Public Blocks
  @Get('blocks')
  async getBlocks(@Query('district_cd') district_cd: number) {
    return this.publicService.getBlocks(district_cd);
  }

  // 🔓 Public Locations
  @Get('locations')
  async getLocations(
    @Query('page') page: number,
    @Query('limit') limit: number,
  ) {
    return this.publicService.getLocations(page, limit);
  }

  // 🔓 Public Trainings
  @Get('trainings')
  async getTrainings() {
    return this.publicService.getTrainings();
  }
}
