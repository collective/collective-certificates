/**
 * Answers the add-on's resource routes, and the CMS UI's `@search`, in the
 * Storybook, where there is no backend. Import it from the stories that use
 * the routes; the other requests go out as they are.
 */
import {
  BLUEPRINT_ROUTE,
  CSV_ROUTE,
  VOCABULARIES_ROUTE,
} from '../helpers/backend';
import { STORY_VOCABULARIES } from './fixtures';

const realFetch = window.fetch.bind(window);

window.fetch = async (input, init) => {
  const url =
    typeof input === 'string'
      ? input
      : input instanceof URL
        ? input.toString()
        : input.url;
  if (url.startsWith(VOCABULARIES_ROUTE)) {
    return Response.json(STORY_VOCABULARIES);
  }
  if (url.startsWith(BLUEPRINT_ROUTE)) {
    return Response.json({ valid: true, errors: [] });
  }
  if (url.startsWith(CSV_ROUTE)) {
    return Response.json({ filename: 'template.csv', csv: 'full_name\n' });
  }
  if (url.startsWith('/@search')) {
    return Response.json({
      items: [
        {
          '@id': '/news/template/signature',
          UID: '3f1c2b9a0d8e7f6a5b4c3d2e1f0a9b8c',
          id: 'signature',
          title: 'Signature',
        },
      ],
    });
  }
  return realFetch(input, init);
};
