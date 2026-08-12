import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { ConfigError, loadConfig } from '../src/config';

const validEnv = {
  NODE_ENV: 'local',
  PORT: '3002',
  MONGODB_URI: 'mongodb://localhost:27017',
  MONGODB_DB: 'melua',
  STORAGE_DRIVER: 'filesystem',
  STORAGE_FILESYSTEM_ROOT: '.storage',
};

describe('configuration validation', () => {
  // BT-0001-04 / EDGE-0001-01
  it('rejects a missing required key by name', () => {
    const { MONGODB_URI: _omitted, ...withoutUri } = validEnv;

    assert.throws(
      () => loadConfig(withoutUri),
      (error: unknown) => {
        assert.ok(error instanceof ConfigError);
        assert.match(error.message, /MONGODB_URI/);
        return true;
      },
    );
  });

  // BT-0001-04 / EDGE-0001-01
  it('rejects a malformed key by name', () => {
    assert.throws(
      () => loadConfig({ ...validEnv, PORT: 'not-a-port' }),
      (error: unknown) => {
        assert.ok(error instanceof ConfigError);
        assert.match(error.message, /PORT/);
        return true;
      },
    );
  });

  // BT-0001-16 / AC-0001-10
  it('omits the supplied value from every rejection message', () => {
    const secret = 'mongodb://user:sup3rs3cret@cluster.example.com';

    assert.throws(
      () => loadConfig({ ...validEnv, MONGODB_URI: secret, PORT: 'bad-value' }),
      (error: unknown) => {
        assert.ok(error instanceof ConfigError);
        assert.doesNotMatch(error.message, /sup3rs3cret/);
        assert.doesNotMatch(error.message, /bad-value/);
        return true;
      },
    );
  });

  // BT-0001-16 / AC-0001-10
  it('names every offending key when several are invalid', () => {
    const { MONGODB_URI: _omitted, ...withoutUri } = validEnv;
    const error = (() => {
      try {
        loadConfig({ ...withoutUri, PORT: 'nope' });
        return null;
      } catch (thrown) {
        return thrown as ConfigError;
      }
    })();

    assert.ok(error instanceof ConfigError);
    assert.match(error.message, /MONGODB_URI/);
    assert.match(error.message, /PORT/);
  });

  it('accepts the documented local configuration', () => {
    const config = loadConfig(validEnv);

    assert.equal(config.port, 3002);
    assert.equal(config.mongo.uri, validEnv.MONGODB_URI);
    assert.equal(config.storage.driver, 'filesystem');
  });
});
