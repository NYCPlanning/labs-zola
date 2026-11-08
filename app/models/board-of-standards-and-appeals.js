import { attr } from '@ember-data/model';
import CartoGeojsonFeature from './carto-geojson-feature';

export default class BoardOfStandardsAndAppeals extends CartoGeojsonFeature {
  @attr properties;

  get address() {
    const { street_number, street_name } = this.properties || {};

    return [street_number, street_name].filter(Boolean).join(' ');
  }

  get cases() {
    return this.properties?.cases || [];
  }
}
