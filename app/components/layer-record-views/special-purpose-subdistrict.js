import config from 'labs-zola/config/environment';
import LayerRecordComponent from './-base';

const { specialDistrictCrosswalk } = config;

export default class SpecialPurposeDistrictRecordComponent extends LayerRecordComponent {
  get readMoreLink() {
    const name = this.model.spsdname;
    const [, [rawAnchor]] = specialDistrictCrosswalk.find(
      ([dist]) => dist === name
    ) || [[], []];
    const anchorName = rawAnchor?.toUpperCase();

    return `https://www.nyc.gov/content/planning/pages/zoning/zoning-districts-guide/special-purpose-districts#${anchorName}`;
  }
}
