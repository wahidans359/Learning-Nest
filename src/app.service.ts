import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
@Injectable()
export class AppService {
  constructor(private configService: ConfigService) {}
  getDbUri(): string {
    const uri = this.configService.get<string>('MONGODB_URI') || '';
    return uri;
  }
  getHello(): string {
    return 'Hello World!';
  }
}
