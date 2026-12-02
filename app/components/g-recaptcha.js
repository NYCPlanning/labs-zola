/* eslint-disable ember/require-super-in-lifecycle-hooks */
import GRecaptcha from 'ember-g-recaptcha/components/g-recaptcha';
import Configuration from 'ember-g-recaptcha/configuration';
import { isPresent } from '@ember/utils';

// The addon's g-recaptcha only supports one instance per page: each instance
// overwrites a single global onload callback and re-appends the script, so
// when two render together (e.g. lot comparison) only the last one gets a
// widget. This override loads the script once, renders every instance that
// was queued while it loaded, and renders immediately once it is available.

const ONLOAD_CALLBACK = '__ember_g_recaptcha_onload_callback';

let pending = [];

function grecaptchaIsReady() {
  return Boolean(window.grecaptcha && window.grecaptcha.render);
}

export default GRecaptcha.extend({
  didInsertElement() {
    // intentionally not calling this._super(): the addon's implementation is
    // what we are replacing
    if (grecaptchaIsReady()) {
      this.renderReCaptcha();
      return;
    }

    pending.push(this);

    if (!window[ONLOAD_CALLBACK]) {
      window[ONLOAD_CALLBACK] = () => {
        const queued = pending;
        pending = [];
        queued
          .filter((widget) => !widget.isDestroying && !widget.isDestroyed)
          .forEach((widget) => widget.renderReCaptcha());
      };

      const baseUrl =
        Configuration.jsUrl ||
        'https://www.google.com/recaptcha/api.js?render=explicit';
      this.appendScript(`${baseUrl}&onload=${ONLOAD_CALLBACK}`);
    }
  },

  willDestroyElement(...args) {
    this._super(...args);
    pending = pending.filter((widget) => widget !== this);
  },

  // pass the widget id along so the caller can execute this specific widget
  renderCallback() {
    const action = this.onRender;
    if (isPresent(action)) {
      action(this.widgetId);
    }
  },
});
