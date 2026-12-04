/**
 * Turns one business's listing facts into everything a page shows.
 * Facts live in businesses.json (one entry per plumber, from its Google Maps listing),
 * copy lives in src/content/site.json, site settings in config/site.json.
 * Pure functions only: the build script embeds one business per page (see page.ts),
 * so the shipped bundle never contains the list of businesses.
 */
import site from '../../config/site.json' with { type: 'json' };
import content from '../content/site.json' with { type: 'json' };
import { fill, type Vars } from '../lib/template.ts';
import { channelFor, type Channel } from '../lib/contact.ts';

export type IconType = 'leak' | 'drain' | 'tank' | 'bathroom' | 'heater' | 'pipe';

export interface ServiceItem {
  id: string;
  title: string;
  description: string;
  iconType: IconType;
}

export interface ServiceArea {
  name: string;
  slug: string;
  parish: string;
}

export interface ReviewItem {
  id: string;
  name: string;
  location: string;
  rating: number;
  date: string;
  text: string;
  service: string;
}

export interface BusinessProfile {
  slug: string;
  name: string;
  phone: string;
  phoneDisplay: string;
  whatsapp: string | null;
  region: string;
  is24h: boolean;
  hours: string | null;
  rating: number;
  reviewCount: number;
  mapsQuery: string;
  useKingstonAreas: boolean;
  publishedOn: string;
  factsCheckedOn: string;
  services?: string[];
}

export interface BusinessConfig extends BusinessProfile {
  areaServed: string;
  hoursText: string;
  hoursShort: string;
  ratingText: string;
  factsCheckedText: string;
  channel: Channel;
  googleMapsLink: string;
  googleMapsEmbedUrl: string;
  author: { name: string; url: string; contactUrl: string };
  serviceItems: ServiceItem[];
  areas: ServiceArea[];
  /** Real Google reviews only, pasted with the owner's agreement. Empty shows the rating summary instead. */
  reviews: ReviewItem[];
  faqs: { question: string; answer: string }[];
  vars: Vars;
}

/** What a built page carries about its business, embedded as JSON by scripts/build-pages.mjs. */
export interface PageData {
  business: BusinessProfile;
  areas: ServiceArea[];
}

export const CONTENT = content;
export const SITE = site;
export const PAGE_DATA_ELEMENT_ID = 'page-data';
const ALL_SERVICES = content.services.items as ServiceItem[];

export function formatDate(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

/** Picks the business from the first URL segment (/<slug>); falls back to the first one. */
export function resolveBusiness(businesses: BusinessProfile[], pathname: string): BusinessProfile {
  const slug = pathname.split('/').filter(Boolean)[0];
  return businesses.find((b) => b.slug === slug) ?? businesses[0];
}

/** The data one page needs: its business and, for Kingston listings, the neighbourhood chips. */
export function pageDataFor(business: BusinessProfile, kingstonAreas: ServiceArea[]): PageData {
  return { business, areas: business.useKingstonAreas ? kingstonAreas : [] };
}

export function buildConfig({ business: b, areas }: PageData): BusinessConfig {
  const channel = channelFor(b);
  const hoursText = b.is24h ? content.hours.open24 : b.hours ?? content.hours.unknown;
  const hoursShort = b.is24h ? content.hours.open24Short : b.hours ?? content.hours.unknown;
  const areaServed = b.region === 'Jamaica' ? 'Jamaica' : `${b.region}, Jamaica`;
  const ratingText = b.rating.toFixed(1);
  const factsCheckedText = formatDate(b.factsCheckedOn);
  const vars: Vars = {
    name: b.name,
    region: b.region,
    areaServed,
    phoneDisplay: b.phoneDisplay,
    rating: ratingText,
    reviewCount: b.reviewCount,
    hoursText,
    hoursShort,
    author: site.author.name,
    factsCheckedOn: factsCheckedText,
    channelName: content.channel[channel].name,
  };
  const serviceItems = b.services ? ALL_SERVICES.filter((s) => b.services!.includes(s.id)) : ALL_SERVICES;
  const faqs = content.faq.items
    .filter((item) => !('only24h' in item && item.only24h) || b.is24h)
    .map((item) => ({ question: fill(item.question, vars), answer: fill(item.answer, vars) }));

  return {
    ...b,
    areaServed,
    hoursText,
    hoursShort,
    ratingText,
    factsCheckedText,
    channel,
    googleMapsLink: fill(site.maps.searchUrl, { query: encodeURIComponent(b.mapsQuery) }),
    googleMapsEmbedUrl: fill(site.maps.embedUrl, { query: encodeURIComponent(b.mapsQuery) }),
    author: site.author,
    serviceItems,
    areas,
    reviews: [],
    faqs,
    vars,
  };
}
