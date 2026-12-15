import { BadRequestException, Injectable } from '@nestjs/common';
import { slugify } from '../common/slug.js';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class TechnologiesService {
  constructor(private readonly prisma: PrismaService) {}

  list() {
    return this.prisma.technology.findMany({
      orderBy: { name: 'asc' },
      select: { id: true, name: true, slug: true, _count: { select: { projects: true } } },
    });
  }

  rename(id: string, name: string) {
    return this.prisma.technology.update({ where: { id }, data: { name, slug: this.slug(name) } });
  }

  async remove(id: string): Promise<void> {
    await this.prisma.technology.delete({ where: { id } });
  }

  /** Returns ids for the given names, creating any that are new. "react" and "React" are the same. */
  async resolve(names: string[]): Promise<string[]> {
    const bySlug = new Map(names.map((name) => [this.slug(name), name]));
    const ids: string[] = [];
    for (const [slug, name] of bySlug) {
      const { id } = await this.prisma.technology.upsert({
        where: { slug },
        create: { slug, name },
        update: {},
        select: { id: true },
      });
      ids.push(id);
    }
    return ids;
  }

  private slug(name: string): string {
    const slug = slugify(name);
    if (!slug) throw new BadRequestException(`"${name}" is not a valid technology name.`);
    return slug;
  }
}
