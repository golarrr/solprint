import { PHASE_DEVELOPMENT_SERVER } from 'next/constants.js';

/** Keep the development server separate from OpenNext's standard production output. */
export default function config(phase) {
  return {
    devIndicators: false,
    ...(phase === PHASE_DEVELOPMENT_SERVER ? {distDir: '.next-dev'} : {}),
    outputFileTracingRoot: process.cwd(),
    images: {remotePatterns: [
      {protocol:'https',hostname:'coin-images.coingecko.com'},
      {protocol:'https',hostname:'assets.coingecko.com'},
      {protocol:'https',hostname:'assets.geckoterminal.com'},
    ]},
  };
}
