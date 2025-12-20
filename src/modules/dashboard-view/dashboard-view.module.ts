import { Module } from '@nestjs/common';
import { DashboardViewController } from './dashboard-view.controller';
import { DashboardViewService } from './dashboard-view.service';

@Module({
  controllers: [DashboardViewController],
  providers: [DashboardViewService],
  exports: [DashboardViewService]
})
export class DashboardViewModule {}