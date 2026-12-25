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
  socials: {
    x: SocialLink;
    linkedin: string;
    github: string;
  };
  calComLink: string;
  formEndpoint: string;
}

export const site: SiteConfig = {
  name: 'Dhrupad Pandya',
  tagline: 'WEBSITES, APPS AND GROWTH',
  copyright: 'Dhrupad Pandya © 2026',
  email: 'hi@dhrupad.dev',
  socials: {
    x: {
      label: 'X',
      handle: '@isthisdhrupad',
      url: 'https://x.com/isthisdhrupad',
    },
    linkedin: 'https://www.linkedin.com/in/dhrupadpandya/',
    github: 'https://github.com/pandyadhrupad',
  },
  calComLink: 'dhrupad-pandya/30min',
  formEndpoint: '',
};
