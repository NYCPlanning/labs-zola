import { module, test } from 'qunit';
import { setupRenderingTest } from 'ember-qunit';
import { render } from '@ember/test-helpers';
import hbs from 'htmlbars-inline-precompile';

const ONLOAD_CALLBACK = '__ember_g_recaptcha_onload_callback';

function stubGrecaptcha() {
  let nextId = 0;
  const rendered = [];
  window.grecaptcha = {
    render(element) {
      rendered.push(element);
      const id = nextId;
      nextId += 1;
      return id;
    },
  };
  return rendered;
}

module('Integration | Component | g-recaptcha', function (hooks) {
  setupRenderingTest(hooks);

  hooks.beforeEach(function () {
    this.originalGrecaptcha = window.grecaptcha;
    this.originalCallback = window[ONLOAD_CALLBACK];
    delete window.grecaptcha;
    delete window[ONLOAD_CALLBACK];

    this.renderedIds = [];
    this.onRender = (id) => this.renderedIds.push(id);
    this.scripts = [];
    this.fakeAppendScript = (src) => this.scripts.push(src);
  });

  hooks.afterEach(function () {
    window.grecaptcha = this.originalGrecaptcha;
    window[ONLOAD_CALLBACK] = this.originalCallback;
    if (window.grecaptcha === undefined) delete window.grecaptcha;
    if (window[ONLOAD_CALLBACK] === undefined) delete window[ONLOAD_CALLBACK];
  });

  test('two instances rendered before the script loads both get their own widget', async function (assert) {
    await render(hbs`
      {{g-recaptcha appendScript=this.fakeAppendScript onRender=this.onRender}}
      {{g-recaptcha appendScript=this.fakeAppendScript onRender=this.onRender}}
    `);

    assert.strictEqual(this.scripts.length, 1, 'script is requested once');
    assert.deepEqual(this.renderedIds, [], 'nothing renders before load');

    const rendered = stubGrecaptcha();
    window[ONLOAD_CALLBACK]();

    assert.strictEqual(rendered.length, 2, 'both widgets render on load');
    assert.notStrictEqual(rendered[0], rendered[1], 'into separate elements');
    assert.deepEqual(this.renderedIds, [0, 1], 'each reports its widget id');
  });

  test('instances inserted after the script loads render immediately', async function (assert) {
    const rendered = stubGrecaptcha();

    await render(hbs`
      {{g-recaptcha appendScript=this.fakeAppendScript onRender=this.onRender}}
      {{g-recaptcha appendScript=this.fakeAppendScript onRender=this.onRender}}
    `);

    assert.strictEqual(this.scripts.length, 0, 'script is not re-appended');
    assert.strictEqual(rendered.length, 2);
    assert.deepEqual(this.renderedIds, [0, 1]);
  });
});
