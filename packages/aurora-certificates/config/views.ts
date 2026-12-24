import type { ConfigType } from '@plone/registry';
import CertificateTemplateView from '../components/CertificateTemplateView/CertificateTemplateView';
import CertificateView from '../components/CertificateView/CertificateView';

/** Views by the portal type the backend registers. */
export const CONTENT_TYPE_VIEWS = {
  Certificate: CertificateView,
  CertificateTemplate: CertificateTemplateView,
};

export default function install(config: ConfigType) {
  config.views.contentTypesViews = {
    ...config.views.contentTypesViews,
    ...CONTENT_TYPE_VIEWS,
  };
  return config;
}
