export interface SocialLink {
  label: string;
  handle?: string;
  url: string;
}

export interface SiteConfig {
  name: string;
  tagline: string;
  copyright: string;
  email: string;
  phone: string;
  phoneHref: string;
  socials: {
    x: SocialLink;
    linkedin: string;
    github: string;
  };
  heroPhoto: string;
  heroIntro: string;
  calComLink: string;
  formEndpoint: string;
}

export const site: SiteConfig = {
  name: 'Dhrupad Pandya',
  tagline: 'websites, apps and growth',
  copyright: 'Dhrupad Pandya © 2026',
  email: 'hi@dhrupad.dev',
  phone: '+91 90999 29535',
  phoneHref: 'tel:+919099929535',
  socials: {
    x: {
      label: 'X',
      handle: '@isthisdhrupad',
      url: 'https://x.com/isthisdhrupad',
    },
    linkedin: 'https://www.linkedin.com/in/dhrupadpandya/',
    github: 'https://github.com/pandyadhrupad',
  },
  heroPhoto: '/dhrupad.jpg',
  heroIntro:
    'Independent developer based in Vadodara. I build fast websites, custom business software, and Android apps—plus lead research that helps businesses win more customers.',
  calComLink: '',
  formEndpoint: '',
};
