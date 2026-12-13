# Minjerribah world exchange

The Sandy club builder stores one working layout per pin. A pin key combines longitude and latitude rounded to seven decimal places with the place name. My designs holds alternative snapshots. The island export includes the current working layouts and the active Sandworm route, without embedding aerial imagery, elevation rasters or older snapshots.

## Map and tiles

Use WGS84 longitude followed by latitude between builders. SandyModel.frame converts site metres east and south to geographic coordinates and back. In Three.js, x is east, y is up, z is south. A positive plan angle is clockwise in degrees. Each site's original local coordinates remain unchanged when viewing another pin.

SandyWorld.local and SandyWorld.ll implement the Sandworm Tunnel Studio tangent frame with origin 153.404, -27.498, Earth radius 6371008.8 m and reference latitude -27.5 degrees. Tile level L spans 160 times 2 to the power L metres. The centre of tile L/i/j is i spans east and j spans south. Use SandyWorld.tiles to get local bounds. Mesh edges include both end samples, so adjacent tiles evaluate the same coordinates. The camera retains a three by three window and reuses overlapping cells. The regional height grids ship together. Aerial textures load per visible tile.

The [Queensland DEM](https://www.data.qld.gov.au/dataset/queensland-elevation-dem-public-time-series-service) is credited in the builder under CC BY-NC 4.0. Dunwich uses a 1501 by 1801 grid centred near 153.4022, -27.4979. Fine and overview samples blend across twelve cells. Sample spacing is separate from accuracy. Depth below ground, local station deck height, edited ground and source terrain are different quantities. The station cutaways have no verified vertical or horizontal control tying them to the DEM.

## Files

Export island writes GeoJSON with a format member of minjerribah-world-1. GIS readers can consume features directly. Each club is a Point and each piece has a Polygon footprint with a site key. Landforms have rectangular bounding footprints. Local shape controls stay on the original item. Tunnel traces are LineStrings with corresponding depthMetres arrays. A loop repeats its first point for the closed trace.

For an editable round trip, keep the top-level sites array of native Sandy drafts and the optional route object. Import merges the sites, keeping replaced drafts in My designs. The first entry becomes active. Editing only the derived GeoJSON features will not modify the native drafts. The existing sandy-club-1 single-venue files still work.

## Sandworm

The station integration opens the live One Mile or Junner Street viewer inside the builder. Anchors come from the Tunnel Studio example route. The route is a proposed surface trace with separate depth labels. Never assign surveyed coordinates to the station drawing vertices from a single station pin.

SandyWorld.concept validates Sandworm Tunnel Studio v2 JSON. SandyWorld.studio encodes its route fragment for a temporary copy. Longer links use file exchange. The user brings revisions back with Import route. No cross-origin storage or automatic overwriting of a Tunnel Studio draft is used.

Run node --test tests/builder-world.test.mjs tests/builder-terrain.test.mjs tests/club-builder.test.mjs tests/release-isolation.test.mjs to check registration, tiles, height continuity, file exchange and public assets.
