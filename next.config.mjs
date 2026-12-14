import { PHASE_DEVELOPMENT_SERVER } from 'next/constants.js';

/** Keep production builds from overwriting a running development server's files. */
export default function config(phase) {
  return {
    devIndicators: false,
    distDir: phase === PHASE_DEVELOPMENT_SERVER ? '.next' : '.next-build',
    images: {remotePatterns: [
      {protocol:'https',hostname:'coin-images.coingecko.com'},
      {protocol:'https',hostname:'assets.coingecko.com'},
      {protocol:'https',hostname:'assets.geckoterminal.com'},
    ]},
  };
}
