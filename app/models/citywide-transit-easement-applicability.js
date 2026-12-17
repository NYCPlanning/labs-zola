import { attr } from '@ember-data/model';
import CartoGeojsonFeature from './carto-geojson-feature';

export default class CitywideTransitEasementApplicability extends CartoGeojsonFeature {
  @attr properties;
}
