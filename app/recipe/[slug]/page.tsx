import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import recipesJson from '@/data/recipes.json';
import { FILMS } from '@/data/films';
import { RecipeDetail } from '@/components/RecipeDetail';
import { PageTransition } from '@/components/PageTransition';
import type { Recipe } from '@/lib/types';

const RECIPES = recipesJson as Recipe[];

export const dynamicParams = false;

export function generateStaticParams() {
  return RECIPES.map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const r = RECIPES.find((x) => x.slug === slug);
  if (!r) return {};
  return {
    title: `${r.name} by ${r.creator}`,
    description: `${FILMS[r.film].name} film simulation recipe for Fujifilm X cameras, by ${r.creator}.`,
  };
}

export default async function RecipePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const r = RECIPES.find((x) => x.slug === slug);
  if (!r) notFound();
  return (
    <PageTransition>
      <RecipeDetail recipe={r} />
    </PageTransition>
  );
}
