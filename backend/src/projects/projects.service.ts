import { Injectable, NotFoundException } from '@nestjs/common';
import { applyOrder, nextOrder, resolveSort } from '../common/ordered-crud.service.js';
import { paginated } from '../common/pagination.dto.js';
import { slugify } from '../common/slug.js';
import { MediaPurpose, PublishState, type Prisma } from '../generated/prisma/client.js';
import { assetSelect, MediaService } from '../media/media.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { TechnologiesService } from '../technologies/technologies.service.js';
import type { AdminProjectQueryDto, CreateProjectDto, UpdateProjectDto } from './projects.dto.js';

const include = {
  thumbnail: assetSelect,
  technologies: {
    orderBy: { sortOrder: 'asc' },
    select: { technology: { select: { id: true, name: true, slug: true } } },
  },
  images: {
    orderBy: { sortOrder: 'asc' },
    select: { id: true, caption: true, asset: assetSelect },
  },
} satisfies Prisma.ProjectInclude;

type ProjectRow = Prisma.ProjectGetPayload<{ include: typeof include }>;

const present = ({ technologies, ...project }: ProjectRow) => ({
  ...project,
  technologies: technologies.map(({ technology }) => technology),
});

const SORT_FIELDS = ['title', 'projectDate', 'createdAt', 'updatedAt', 'sortOrder'];

@Injectable()
export class ProjectsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly media: MediaService,
    private readonly technologies: TechnologiesService,
  ) {}

  async list(query: AdminProjectQueryDto) {
    const search = query.search?.trim();
    const contains = { contains: search, mode: 'insensitive' as const };
    const where: Prisma.ProjectWhereInput = {
      publishState: query.publishState,
      category: query.category,
      featured: query.featured,
      technologies: query.technology ? { some: { technology: { slug: query.technology } } } : undefined,
      OR: search
        ? [
            { title: contains },
            { shortDescription: contains },
            { description: contains },
            { organization: contains },
            { technologies: { some: { technology: { name: contains } } } },
          ]
        : undefined,
    };
    const [rows, total] = await Promise.all([
      this.prisma.project.findMany({
        where,
        include,
        orderBy: resolveSort(query, SORT_FIELDS),
        skip: (query.page - 1) * query.limit,
        take: query.limit,
      }),
      this.prisma.project.count({ where }),
    ]);
    return paginated(rows.map(present), total, query);
  }

  async getPublished(slug: string) {
    const project = await this.prisma.project.findFirst({
      where: { slug, publishState: PublishState.PUBLISHED },
      include,
    });
    if (!project) throw new NotFoundException('Project not found');
    return present(project);
  }

  async get(id: string) {
    const project = await this.prisma.project.findUnique({ where: { id }, include });
    if (!project) throw new NotFoundException('Project not found');
    return present(project);
  }

  async create(dto: CreateProjectDto) {
    const { technologies = [], images = [], slug, ...fields } = dto;
    await this.assertFiles(dto);
    const links = await this.technologyLinks(technologies);
    const project = await this.prisma.project.create({
      data: {
        ...fields,
        slug: slug ?? (await this.uniqueSlug(dto.title)),
        sortOrder: await nextOrder(this.prisma.project),
        technologies: { create: links },
        images: { create: images.map((image, sortOrder) => ({ ...image, sortOrder })) },
      },
      include,
    });
    return present(project);
  }

  async update(id: string, dto: UpdateProjectDto) {
    const before = await this.get(id);
    const { technologies, images, ...fields } = dto;
    await this.assertFiles(dto);
    const links = technologies && (await this.technologyLinks(technologies));
    const project = await this.prisma.project.update({
      where: { id },
      data: {
        ...fields,
        // Nested deleteMany runs before create, inside one transaction.
        technologies: links && { deleteMany: {}, create: links },
        images: images && {
          deleteMany: {},
          create: images.map((image, sortOrder) => ({ ...image, sortOrder })),
        },
      },
      include,
    });
    await this.media.releaseUnused([before.thumbnailId, ...before.images.map(({ asset }) => asset.id)]);
    return present(project);
  }

  async remove(id: string): Promise<void> {
    const project = await this.get(id);
    await this.prisma.project.delete({ where: { id } });
    await this.media.releaseUnused([project.thumbnailId, ...project.images.map(({ asset }) => asset.id)]);
  }

  reorder(ids: string[]): Promise<void> {
    return applyOrder(this.prisma, this.prisma.project, ids);
  }

  private async assertFiles(dto: UpdateProjectDto) {
    await this.media.assertUsable([dto.thumbnailId], MediaPurpose.PROJECT_THUMBNAIL);
    await this.media.assertUsable((dto.images ?? []).map(({ assetId }) => assetId), MediaPurpose.PROJECT_SCREENSHOT);
  }

  private async technologyLinks(names: string[]) {
    const ids = await this.technologies.resolve(names);
    return ids.map((technologyId, sortOrder) => ({ technologyId, sortOrder }));
  }

  private async uniqueSlug(title: string): Promise<string> {
    const base = slugify(title) || 'project';
    for (let suffix = 1; ; suffix++) {
      const slug = suffix === 1 ? base : `${base}-${suffix}`;
      if (!(await this.prisma.project.findUnique({ where: { slug }, select: { id: true } }))) return slug;
    }
  }
}
