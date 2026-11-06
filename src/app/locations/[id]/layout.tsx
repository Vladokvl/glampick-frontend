import type { Metadata } from 'next';

type Props = {
  params: Promise<{ id: string }>;
  children: React.ReactNode;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'https://api.glampick.zhovtok.work/api';

  try {
    const res = await fetch(`${apiUrl}/catalog/locations/${id}`, { next: { revalidate: 60 } });
    if (res.ok) {
      const location = await res.json();
      return {
        title: `${location.name} — Бронювання відпочинку | GlamPick`,
        description:
          location.description ||
          `Відпочинок у комплексі ${location.name}. Бронюйте котеджі, чани та спа онлайн.`,
        openGraph: {
          title: `${location.name} | GlamPick`,
          description:
            location.description ||
            `Відпочинок у комплексі ${location.name}. Бронюйте котеджі та чани онлайн.`,
          images: location.images?.[0] ? [{ url: location.images[0] }] : [],
        },
      };
    }
  } catch {
    // fallback
  }

  return {
    title: 'Комплекс відпочинку | GlamPick',
    description: 'Бронювання котеджів, глемпінгів та карпатських чанів на платформі GlamPick.',
  };
}

export default function LocationLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
