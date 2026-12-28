import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import type { CreateTaskDto, UpdateTaskDto } from './dto/task.dto.js';
import { Task } from './task.entity.js';

/** Todas las consultas filtran por usuario: nadie llega a las tareas de otra cuenta. */
@Injectable()
export class TasksService {
  constructor(
    @InjectRepository(Task) private readonly tasks: Repository<Task>,
  ) {}

  findAll(userId: string): Promise<Task[]> {
    return this.tasks.find({
      where: { userId },
      order: { done: 'ASC', createdAt: 'DESC' },
    });
  }

  async findOne(userId: string, id: string): Promise<Task> {
    const task = await this.tasks.findOneBy({ id, userId });
    if (!task) throw new NotFoundException('No se encontró la tarea.');
    return task;
  }

  async create(userId: string, dto: CreateTaskDto): Promise<Task> {
    const { id } = await this.tasks.save(
      this.tasks.create({ title: dto.title, userId }),
    );
    return this.findOne(userId, id);
  }

  async update(userId: string, id: string, dto: UpdateTaskDto): Promise<Task> {
    const task = await this.findOne(userId, id);
    return this.tasks.save(this.tasks.merge(task, dto));
  }

  async remove(userId: string, id: string): Promise<void> {
    await this.tasks.remove(await this.findOne(userId, id));
  }
}
