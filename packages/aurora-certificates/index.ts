import type { ConfigType } from '@plone/registry';
import installRoutes from './config/routes';
import installSettings from './config/settings';
import installViews from './config/views';
import installWidgets from './config/widgets';

/**
 * The certificates for Plone Aurora: the views of certificates and their
 * templates, the verification page, and the widgets of a template's
 * design and sample data, with the designer. The add-on's data is the same
 * as the Volto add-on's.
 */
export default function install(config: ConfigType) {
  installSettings(config);
  installWidgets(config);
  installViews(config);
  installRoutes(config);

  return config;
}
