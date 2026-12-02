import { module, test } from 'qunit';
import { setupTest } from 'ember-qunit';
import window from 'ember-window-mock';
import { setupWindowMock } from 'ember-window-mock/test-support';

module('Unit | Component | recaptcha-block', function (hooks) {
  setupTest(hooks);

  // Replace this with your real tests.
  test('its actions update its args', function (assert) {
    const component = this.owner
      .factoryFor('component:recaptcha-block')
      .create();

    // reCaptchaResponse starts off undefined
    let reCaptchaResponse = component.get('reCaptchaResponse');
    assert.equal(reCaptchaResponse, undefined);

    // Fake resolving the reCAPTCHA, which fires the onCaptchaResolved action
    component.onCaptchaResolved('1234567890ABCDEFGHIJ');
    reCaptchaResponse = component.get('reCaptchaResponse');
    assert.equal(reCaptchaResponse, '1234567890ABCDEFGHIJ');
  });

  module('executing its own widget', function (innerHooks) {
    setupWindowMock(innerHooks);

    innerHooks.beforeEach(function () {
      this.executed = [];
      window.grecaptcha = { execute: (id) => this.executed.push(id) };
      this.createBlock = () => {
        const block = this.owner
          .factoryFor('component:recaptcha-block')
          .create();
        block.set('isTestEnvironment', false);
        return block;
      };
    });

    test('it executes its own widget id, not the default widget', function (assert) {
      const first = this.createBlock();
      const second = this.createBlock();
      first.onCaptchaRendered(0);
      second.onCaptchaRendered(1);

      second.resolveCaptcha();

      assert.deepEqual(this.executed, [1]);
    });

    test('a click before the widget renders executes once it renders', function (assert) {
      const block = this.createBlock();

      block.resolveCaptcha();
      assert.deepEqual(this.executed, [], 'nothing to execute yet');

      block.onCaptchaRendered(3);
      assert.deepEqual(this.executed, [3]);
    });
  });
});
