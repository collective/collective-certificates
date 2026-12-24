import { useEffect, useState } from 'react';
import { fetchTemplateImages } from '../helpers/backend';
import { templateImages } from '../helpers/image';
import type { TemplateImage } from '../helpers/image';

const NONE: TemplateImage[] = [];

/**
 * The Image items inside a saved template, for the designer. A template
 * being added has none.
 *
 * @param templatePath The template's path; `null` while it is being added.
 * @returns The images, in their order.
 */
export default function useTemplateImages(
  templatePath: string | null,
): TemplateImage[] {
  const [images, setImages] = useState<TemplateImage[]>(NONE);
  useEffect(() => {
    if (!templatePath) {
      setImages(NONE);
      return undefined;
    }
    const controller = new AbortController();
    fetchTemplateImages(templatePath, controller.signal)
      .then((items) =>
        setImages(
          templateImages(
            items.map((item) => ({
              '@id': item['@id'],
              '@type': 'Image',
              id: item.id,
              title: item.title,
            })),
          ),
        ),
      )
      .catch(() => {
        if (!controller.signal.aborted) setImages(NONE);
      });
    return () => controller.abort();
  }, [templatePath]);
  return images;
}
