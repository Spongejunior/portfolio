import { Controller, Get, Req } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { PrismaService } from '../prisma/prisma.service.js';

const RECENT = { take: 8, orderBy: { updatedAt: 'desc' as const } };

@ApiTags('Admin: dashboard')
@Controller('admin/dashboard')
export class DashboardController {
  constructor(private readonly prisma: PrismaService) {}

  /** Shows the visitor address the API sees, for checking TRUST_PROXY_HOPS after deployment. */
  @Get('connection')
  connection(@Req() request: Request) {
    return { ip: request.ip, forwardedFor: request.headers['x-forwarded-for'] ?? null };
  }

  /** Totals and the most recently changed content. */
  @Get()
  async overview() {
    const db = this.prisma;
    const title = { id: true, title: true, updatedAt: true };
    const [counts, recent] = await Promise.all([
      Promise.all([
        db.project.count(),
        db.project.count({ where: { featured: true } }),
        db.project.count({ where: { publishState: 'DRAFT' } }),
        db.skill.count(),
        db.experience.count(),
        db.research.count(),
        db.education.count(),
        db.certification.count(),
        db.contactMessage.count(),
        db.contactMessage.count({ where: { isRead: false, isArchived: false } }),
      ]),
      Promise.all([
        db.project.findMany({ ...RECENT, select: title }),
        db.experience.findMany({ ...RECENT, select: title }),
        db.research.findMany({ ...RECENT, select: title }),
        db.certification.findMany({ ...RECENT, select: title }),
        db.education.findMany({ ...RECENT, select: { id: true, qualification: true, updatedAt: true } }),
        db.skill.findMany({ ...RECENT, select: { id: true, name: true, updatedAt: true } }),
      ]),
    ]);
    const [projects, featured, drafts, skills, experience, research, education, certifications, messages, unread] =
      counts;
    const [projectRows, experienceRows, researchRows, certificationRows, educationRows, skillRows] = recent;
    const updates = [
      ...projectRows.map((row) => ({ ...row, type: 'project' })),
      ...experienceRows.map((row) => ({ ...row, type: 'experience' })),
      ...researchRows.map((row) => ({ ...row, type: 'research' })),
      ...certificationRows.map((row) => ({ ...row, type: 'certification' })),
      ...educationRows.map(({ qualification, ...row }) => ({ ...row, title: qualification, type: 'education' })),
      ...skillRows.map(({ name, ...row }) => ({ ...row, title: name, type: 'skill' })),
    ];
    return {
      counts: {
        projects,
        featuredProjects: featured,
        draftProjects: drafts,
        skills,
        experience,
        research,
        education,
        certifications,
        messages,
        unreadMessages: unread,
      },
      recentUpdates: updates.sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime()).slice(0, 8),
    };
  }
}
