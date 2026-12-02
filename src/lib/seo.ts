import { Metadata } from 'next';
import { getBaseUrl } from './utils';
import { APP_NAME, APP_TAGLINE } from './constants';

interface MetadataProps {
  title?: string;
  description?: string;
  path?: string;
  ogImage?: string;
  noIndex?: boolean;
  type?: 'website' | 'article' | 'profile';
}

export function generateMetadata({
  title,
  description = APP_TAGLINE,
  path = '',
  ogImage = '/og-image.jpg',
  noIndex = false,
  type = 'website',
}: MetadataProps = {}): Metadata {
  const url = `${getBaseUrl()}${path}`;
  const fullTitle = title ? `${title} | ${APP_NAME}` : `${APP_NAME} - ${APP_TAGLINE}`;

  return {
    title: fullTitle,
    description,
    metadataBase: new URL(getBaseUrl()),
    alternates: {
      canonical: url,
    },
    openGraph: {
      title: fullTitle,
      description,
      url,
      siteName: APP_NAME,
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: fullTitle,
        },
      ],
      type,
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description,
      images: [ogImage],
    },
    robots: {
      index: !noIndex,
      follow: !noIndex,
      googleBot: {
        index: !noIndex,
        follow: !noIndex,
      },
    },
  };
}

export function generateBreadcrumbSchema(items: { name: string; item: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: `${getBaseUrl()}${item.item}`,
    })),
  };
}

export function generateWebsiteSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: APP_NAME,
    url: getBaseUrl(),
    potentialAction: {
      '@type': 'SearchAction',
      target: `${getBaseUrl()}/search?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };
}

export function generateOrganizationSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: APP_NAME,
    url: getBaseUrl(),
    logo: `${getBaseUrl()}/logo.png`,
  };
}

export function generateQuizSchema(quiz: { title: string; description: string; url: string }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Quiz',
    name: quiz.title,
    description: quiz.description,
    url: `${getBaseUrl()}${quiz.url}`,
    about: {
      '@type': 'Thing',
      name: 'Educational Assessment',
    },
  };
}

export function generateFAQSchema(faqs: { question: string; answer: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}
