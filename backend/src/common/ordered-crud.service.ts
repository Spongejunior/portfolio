import { BadRequestException, NotFoundException } from '@nestjs/common';
import type { PrismaService } from '../prisma/prisma.service.js';
import { PageQueryDto, paginated, type Paginated } from './pagination.dto.js';

/** Prisma has no shared type for model delegates, so this describes the few methods used here. */
export interface Delegate {
  findMany(args?: any): any;
  findUnique(args: any): any;
  count(args?: any): any;
  aggregate(args: any): any;
  create(args: any): any;
  update(args: any): any;
  delete(args: any): any;
}

interface CrudOptions {
  label: string;
  searchFields: string[];
  sortFields: string[];
  include?: Record<string, unknown>;
}

/** Shared list/create/update/delete/reorder behaviour for simple, manually ordered records. */
export abstract class OrderedCrudService<
  T extends { id: string },
  CreateDto extends object,
  UpdateDto extends object,
> {
  protected constructor(
    protected readonly prisma: PrismaService,
    private readonly delegate: Delegate,
    private readonly options: CrudOptions,
  ) {}

  listPublic(): Promise<T[]> {
    return this.delegate.findMany({
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
      include: this.options.include,
    });
  }

  async list(query: PageQueryDto): Promise<Paginated<T>> {
    const { searchFields, sortFields, include } = this.options;
    const search = query.search?.trim();
    const where = search
      ? { OR: searchFields.map((field) => ({ [field]: { contains: search, mode: 'insensitive' } })) }
      : {};
    const [data, total] = await Promise.all([
      this.delegate.findMany({
        where,
        include,
        orderBy: resolveSort(query, sortFields),
        skip: (query.page - 1) * query.limit,
        take: query.limit,
      }),
      this.delegate.count({ where }),
    ]);
    return paginated(data as T[], total, query);
  }

  async get(id: string): Promise<T> {
    const record = await this.delegate.findUnique({ where: { id }, include: this.options.include });
    if (!record) throw new NotFoundException(`${this.options.label} not found`);
    return record;
  }

  async create(dto: CreateDto): Promise<T> {
    return this.delegate.create({
      data: { ...dto, sortOrder: await nextOrder(this.delegate) },
      include: this.options.include,
    });
  }

  async update(id: string, dto: UpdateDto): Promise<T> {
    await this.get(id);
    return this.delegate.update({ where: { id }, data: { ...dto }, include: this.options.include });
  }

  async remove(id: string): Promise<void> {
    await this.get(id);
    await this.delegate.delete({ where: { id } });
  }

  reorder(ids: string[]): Promise<void> {
    return applyOrder(this.prisma, this.delegate, ids);
  }
}

export async function nextOrder(delegate: Delegate, where?: object): Promise<number> {
  const { _max } = await delegate.aggregate({ where, _max: { sortOrder: true } });
  return (_max.sortOrder ?? -1) + 1;
}

export async function applyOrder(prisma: PrismaService, delegate: Delegate, ids: string[]): Promise<void> {
  const found = await delegate.count({ where: { id: { in: ids } } });
  if (found !== ids.length) throw new BadRequestException('Some records no longer exist. Refresh and try again.');
  await prisma.$transaction(ids.map((id, sortOrder) => delegate.update({ where: { id }, data: { sortOrder } })));
}

export function resolveSort(query: PageQueryDto, allowed: string[]): Record<string, 'asc' | 'desc'>[] {
  if (!query.sort) return [{ sortOrder: 'asc' }, { createdAt: 'asc' }];
  if (!allowed.includes(query.sort)) {
    throw new BadRequestException(`sort must be one of: ${allowed.join(', ')}`);
  }
  return [{ [query.sort]: query.order }];
}
