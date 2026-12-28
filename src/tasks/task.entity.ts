import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { TimestampedEntity } from '../common/timestamped.entity.js';
import { User } from '../users/user.entity.js';

@Entity('tasks')
export class Task extends TimestampedEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 200 })
  title: string;

  @Column({ type: 'boolean', default: false })
  done: boolean;

  @Index('ix_tasks_user_id')
  @Column({ type: 'varchar', length: 36, select: false })
  userId: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE', nullable: false })
  @JoinColumn({ name: 'user_id', foreignKeyConstraintName: 'fk_tasks_user' })
  user?: User;
}
