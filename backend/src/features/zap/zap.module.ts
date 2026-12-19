import { Module } from '@nestjs/common';
import { ZapClientService } from './zap-client.service.js';
import { ZapController } from './zap.controller.js';

@Module({
  controllers: [ZapController],
  providers: [ZapClientService],
  exports: [ZapClientService],
})
export class ZapModule {}
