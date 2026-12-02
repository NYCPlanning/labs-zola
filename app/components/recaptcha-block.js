import Component from '@ember/component';
import { action } from '@ember/object';
import window from 'ember-window-mock';
import ENV from '../config/environment';

export default class RecaptchaBlock extends Component {
  isTestEnvironment = ENV.environment === 'test';

  // id of this block's own reCAPTCHA widget. Several blocks can be on the
  // page at once (e.g. lot comparison), so we must always execute our own
  // widget rather than grecaptcha's default (the first one rendered).
  widgetId = null;

  executeWhenRendered = false;

  @action
  onCaptchaRendered(widgetId) {
    this.set('widgetId', widgetId);

    if (this.executeWhenRendered) {
      this.set('executeWhenRendered', false);
      window.grecaptcha.execute(widgetId);
    }
  }

  @action
  onCaptchaResolved(reCaptchaResponse) {
    this.set('reCaptchaResponse', reCaptchaResponse);
    this.set('reCaptchaWaiting', false);
  }

  @action
  resolveCaptcha() {
    this.set('reCaptchaWaiting', true);
    if (this.isTestEnvironment) {
      // Do nothing
    } else if (this.widgetId === null) {
      // widget hasn't rendered yet; execute it as soon as it does
      this.set('executeWhenRendered', true);
    } else {
      window.grecaptcha.execute(this.widgetId);
    }
  }
}
