# Resolve the domutils audit finding

SVGO 4.1.0 pulls in css-select 6, which requests domutils 3. npm audit reports high-severity issues
in that branch. The suggested forced fix would downgrade Astro to 5.

Override domutils only under css-select to use the patched 4.1 series. This crosses a major version,
so check SVG optimization when updating dependencies. Remove the override when the upstream range
allows a patched release and the high-severity audit passes without it.
