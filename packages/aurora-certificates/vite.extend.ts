import type { UserConfig } from 'vite';

/**
 * Pre-bundles the core of the certificates, and the drag library of the
 * designer, in development, so that opening the designer the first time
 * doesn't make Vite reload the page.
 */
export default function extendViteConfig(config: UserConfig): UserConfig {
  return {
    ...config,
    optimizeDeps: {
      ...config.optimizeDeps,
      include: [
        ...(config.optimizeDeps?.include ?? []),
        '@plone-collective/aurora-certificates > @plone-collective/certificates',
        '@plone-collective/aurora-certificates > react-moveable',
        '@plone/registry',
      ],
    },
  };
}
