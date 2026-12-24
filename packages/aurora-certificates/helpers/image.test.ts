import { describe, expect, it } from 'vitest';
import { imageSource, templateImages } from './image';

describe('imageSource', () => {
  it('draws an uploaded image as a data URL, with no size', () => {
    expect(
      imageSource({
        data: 'AAAA',
        encoding: 'base64',
        'content-type': 'image/png',
      }),
    ).toEqual({
      url: 'data:image/png;base64,AAAA',
    });
  });

  it('draws a stored image from its download, with its size', () => {
    expect(
      imageSource({
        download: '/news/bg/@@download/file',
        width: 10,
        height: 20,
      }),
    ).toEqual({
      url: '/news/bg/@@download/file',
      width: 10,
      height: 20,
    });
  });

  it('has nothing to draw for an empty field', () => {
    expect(imageSource(null)).toBeNull();
    expect(imageSource(undefined)).toBeNull();
  });
});

describe('templateImages', () => {
  it('keeps the Image items, with their ids and addresses', () => {
    expect(
      templateImages([
        {
          '@id': '/news/template/signature/',
          '@type': 'Image',
          id: 'signature',
          title: 'Signature',
        },
        { '@id': '/news/template/notes', '@type': 'Document', id: 'notes' },
        { '@id': '/news/template/logo', '@type': 'Image' },
      ]),
    ).toEqual([
      {
        id: 'signature',
        title: 'Signature',
        href: '/news/template/signature',
        url: '/news/template/signature/@@images/image',
      },
      {
        id: 'logo',
        title: 'logo',
        href: '/news/template/logo',
        url: '/news/template/logo/@@images/image',
      },
    ]);
  });

  it('has no images without items', () => {
    expect(templateImages(undefined)).toEqual([]);
  });
});
