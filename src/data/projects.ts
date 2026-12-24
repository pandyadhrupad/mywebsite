export interface ProjectCard {
  index: string;
  title: string;
  subtitle: string;
  url: string;
  previewVariant: 'directory' | 'advisory' | 'showcase';
  image?: string;
}

export const projects: ProjectCard[] = [
  {
    index: '[01]',
    title: 'StudentDiscounts.fyi',
    subtitle: 'Directory / Web Application',
    url: 'https://studentdiscounts.fyi',
    previewVariant: 'directory',
    image: '/studentdiscount.png',
  },
  {
    index: '[02]',
    title: 'JP Associate',
    subtitle: 'Corporate Web / Lead Capture',
    url: 'https://jpassociate.in',
    previewVariant: 'advisory',
    image: '/jpassociate.png',
  },
  {
    index: '[03]',
    title: 'SampleBox',
    subtitle: 'Product Showcase / Web Build',
    url: 'https://samplebox-two.vercel.app/',
    previewVariant: 'showcase',
    image: '/samplewebsite.png',
  },
];
