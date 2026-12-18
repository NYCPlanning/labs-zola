import { attr } from '@ember-data/model';
import { alias } from '@ember/object/computed';
import CartoGeojsonFeature from './carto-geojson-feature';

export default class SpecialPurposeSubdistrict extends CartoGeojsonFeature {
  @attr properties;

  @alias('properties.spsdname') title;

  @alias('properties.spsdlbl') subtitle;
}
