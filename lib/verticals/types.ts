export type VerticalConfig = {
  slug: string;
  label: string;
  schemaType: string;
  priceUnit: string;
  defaultServices: { title: string; description: string; priceFrom?: number; unit?: string }[];
  heroTemplates: string[];
  faqTemplate: { q: string; a: string }[];
  trustBlocks: string[];
  defaultStages: { title: string; description: string; duration?: string }[];
};
