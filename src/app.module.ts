import { Module } from '@nestjs/common';

import { ConfigModule } from '@nestjs/config';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';
import { EnvConfiguration } from './config/app.config';
import { MongooseModule } from '@nestjs/mongoose';
import { CommonModule } from './common/common.module';
import { AuthModule } from './auth/auth.module';
import { UserModule } from './user/user.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      load: [EnvConfiguration]
    }),
    ServeStaticModule.forRoot({
      rootPath: join(__dirname,'...','public')
    }),

    MongooseModule.forRoot(process.env.MONGODB ?? (() => { throw new Error('MONGODB environment variable is not defined'); })(),{
    dbName: 'gamesDB'
 }),

    CommonModule,

    AuthModule,

    UserModule,
  ],
  
})
export class AppModule {}
