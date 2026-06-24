type DocsStaticParamsSource = {
  generateParams: (slugKey: 'slug', localeKey: 'locale') => Array<Record<string, unknown>>;
};

export function shouldGenerateDocsStaticParams(nodeEnv = process.env.NODE_ENV) {
  return nodeEnv === 'production';
}

export function getDocsStaticParams(
  paramsSource: DocsStaticParamsSource,
  nodeEnv = process.env.NODE_ENV,
) {
  if (!shouldGenerateDocsStaticParams(nodeEnv)) {
    return [];
  }

  return paramsSource.generateParams('slug', 'locale');
}
