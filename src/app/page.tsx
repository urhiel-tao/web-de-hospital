import { prisma } from "@/lib/prisma";
import {
  FALLBACK_ANNOUNCEMENTS,
  FALLBACK_TESTIMONIALS,
} from "@/lib/static-data";
import { HomePageClient } from "@/components/HomePageClient";

export const dynamic = "force-dynamic";

async function getHomeData() {
  try {
    const [announcements, testimonials] = await Promise.all([
      prisma.announcement.findMany({
        where: { active: true },
        orderBy: { publishedAt: "desc" },
        take: 3,
      }),
      prisma.testimonial.findMany({
        where: { featured: true },
        orderBy: { createdAt: "desc" },
        take: 6,
      }),
    ]);

    return {
      announcements:
        announcements.length > 0
          ? announcements.map((a) => ({
              ...a,
              publishedAt: a.publishedAt.toISOString(),
            }))
          : FALLBACK_ANNOUNCEMENTS,
      testimonials:
        testimonials.length > 0 ? testimonials : FALLBACK_TESTIMONIALS,
    };
  } catch {
    return {
      announcements: FALLBACK_ANNOUNCEMENTS,
      testimonials: FALLBACK_TESTIMONIALS,
    };
  }
}

export default async function HomePage() {
  const { announcements, testimonials } = await getHomeData();
  return (
    <HomePageClient
      announcements={announcements}
      testimonials={testimonials}
    />
  );
}
