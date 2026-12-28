import { Column, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';
import { TimestampedEntity } from '../common/timestamped.entity.js';

@Entity('users')
export class User extends TimestampedEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Index('uq_users_email', { unique: true })
  @Column({ type: 'varchar', length: 255 })
  email: string;

  @Column({ type: 'varchar', length: 50 })
  username: string;

  /** No se incluye en las consultas salvo que se pida con `addSelect`. */
  @Column({ type: 'varchar', length: 255, select: false })
  passwordHash: string;
}
