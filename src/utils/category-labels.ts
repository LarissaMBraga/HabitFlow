const DEFAULT_CATEGORY_LABELS: Record<string, { pt: string; es: string }> = {
  Personal: { pt: 'Pessoal', es: 'Personal' },
  Health: { pt: 'Saúde', es: 'Salud' },
  Wellness: { pt: 'Bem-estar', es: 'Bienestar' },
  Learning: { pt: 'Aprendizado', es: 'Aprendizaje' },
};

export function translateCategory(category: string, language: string): string {
  const labels = DEFAULT_CATEGORY_LABELS[category];

  if (!labels) return category;

  if (language === 'pt-BR') return labels.pt;
  if (language === 'es') return labels.es;

  return category;
}