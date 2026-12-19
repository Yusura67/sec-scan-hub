import { Controller, Get } from '@nestjs/common';
import { ZapClientService } from './zap-client.service.js';

@Controller('zap')
export class ZapController {
  constructor(private readonly zapClient: ZapClientService) {}

  @Get('health')
  checkHealth() {
    return this.zapClient.checkHealth();
  }
}
