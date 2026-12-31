import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import App from './App';
import { EDUCATION, EXPERIENCE, LINKS, PROFILE, RESEARCH } from '@/data/portfolio';

const SITE = 'https://mohammadserajansari.github.io/';

/** The page's text, so that it can be read without running scripts. */
export const page = () => renderToString(<StrictMode><App /></StrictMode>);

/** Tells search engines whose page this is, in the words of schema.org. Every fact comes from the portfolio's own records. */
export function person() {
  const job = EXPERIENCE.find((x) => x.id === 'mgt')!;
  const past = EXPERIENCE.filter((x) => ['anervea', 'neurocare'].includes(x.id));
  const id = `${SITE}#person`;
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'WebSite', '@id': `${SITE}#website`, url: SITE, name: PROFILE.name },
      { '@type': 'ProfilePage', '@id': `${SITE}#page`, url: SITE, isPartOf: { '@id': `${SITE}#website` }, mainEntity: { '@id': id } },
      {
        '@type': 'Person', '@id': id, url: SITE, name: PROFILE.name, alternateName: 'Mohammad Seraj Ansari',
        image: `${SITE}Mohammad_Seraj.png`, jobTitle: job.role, worksFor: { '@type': 'Organization', name: job.company },
        alumniOf: [
          ...EDUCATION.map((x) => ({ '@type': 'CollegeOrUniversity', name: x.school })),
          ...past.map((x) => ({ '@type': 'Organization', name: x.company })),
        ],
        knowsAbout: ['Agentic AI', 'Large language models', 'Retrieval-augmented generation', 'Graph neural networks', 'Computational biology', 'Computational drug discovery'],
        sameAs: [LINKS.linkedin, LINKS.github],
      },
      {
        '@type': 'ScholarlyArticle', headline: RESEARCH.paper, url: 'https://doi.org/10.1021/acsomega.6c10110', datePublished: '2026-11-04',
        isPartOf: { '@type': 'Periodical', name: 'ACS Omega' },
        author: RESEARCH.authors.map((name) => (name === PROFILE.name ? { '@id': id } : { '@type': 'Person', name })),
      },
    ],
  }).replace(/</g, '\\u003c');
}
