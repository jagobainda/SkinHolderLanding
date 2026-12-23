# Resolve the css-what audit findings

SVGO 4.1.0 and css-select 6 request css-what 7, which npm audit reports as moderate. The suggested forced fix
would downgrade Astro to 5.

Override css-what with the patched 8.1 series. SVGO does not declare this major version, and astro-icon uses SVGO
to optimize the icons in `src/icons/`. The built pages were identical before and after the change, so compare them
again when updating SVGO. Remove the override when the upstream range allows a patched release.
