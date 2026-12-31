import { EventEmitter } from 'events';
import { HomebridgeAPI } from 'homebridge/lib/api';
import { Client } from 'tplink-smarthome-api';
// const rewire = require('rewire');

import TplinkSmarthomePlatform from '../src/platform';

// const { TplinkAccessory } = require('../lib/tplink-accessory');

import {
  platformAccessories,
  platformAccessoriesIssues,
} from './fixtures/platform-accessories';

const log = () => {};
log.prefix = '';
log.debug = () => {};
log.error = () => {};
log.info = () => {};
log.success = () => {};
log.log = () => {};
log.warn = () => {};

describe('TplinkSmarthomePlatform', function () {
  let platform: TplinkSmarthomePlatform;
  let tplinkDevice: EventEmitter;
  beforeEach(function () {
    platform = new TplinkSmarthomePlatform(
      log,
      { platform: '', name: 'tplink' },
      new HomebridgeAPI()
    );

    tplinkDevice = new EventEmitter();
    Object.assign(tplinkDevice, {
      id: 'ABC',
      deviceType: 'plug',
      model: 'HS100',
      supportsDimmer: false,
      alias: 'TEST',
    });
  });

  // describe('~createTplinkAccessory', function () {
  //   const createTplinkAccessory = TplinkSmarthomePlatform.__get__(
  //     'createTplinkAccessory'
  //   );
  //   // const platform = { config: { switchModels: ['HS200'] } };
  //   it('should create TplinkAccessory', function () {
  //     const accessory = createTplinkAccessory(platform, null, tplinkDevice);
  //     expect(accessory).to.be.instanceof(TplinkAccessory);
  //   });
  // });

  describe('#addAccessory', function () {
    it.skip('should add platformAccessory to #homebridgeAccessories', function () {});
  });

  describe('#configureAccessory', function () {
    platformAccessories.forEach(function (platformAccessory) {
      describe(platformAccessory.displayName, function () {
        it('should add platformAccessory to #configuredAccessories', function () {
          platform.configureAccessory(platformAccessory);

          // eslint-disable-next-line @typescript-eslint/dot-notation
          const hbAccessories = platform['configuredAccessories'];

          expect(hbAccessories).toBeInstanceOf(Map);
          expect(hbAccessories).toHaveProperty('size', 1);
          expect(hbAccessories.get(platformAccessory.UUID)).toBe(
            platformAccessory
          );
        });
      });
    });

    describe('Context Missing', function () {
      it('should add platformAccessory to #configuredAccessories', function () {
        const platformAccessory =
          platformAccessoriesIssues.get('CONTEXT_MISSING');
        platform.configureAccessory(platformAccessory);

        // eslint-disable-next-line @typescript-eslint/dot-notation
        const hbAccessories = platform['configuredAccessories'];

        expect(hbAccessories).toBeInstanceOf(Map);
        expect(hbAccessories).toHaveProperty('size', 1);
        expect(hbAccessories.get(platformAccessory.UUID)).toBe(
          platformAccessory
        );
      });
    });
  });
});

describe('energy polling on shutdown', () => {
  let api: HomebridgeAPI;

  beforeEach(() => {
    jest.useFakeTimers();
    jest.spyOn(Client.prototype, 'startDiscovery').mockReturnThis();
    jest.spyOn(Client.prototype, 'stopDiscovery').mockImplementation(() => {});
    api = new HomebridgeAPI();
    const platform = new TplinkSmarthomePlatform(
      log,
      { platform: '', name: 'tplink' },
      api
    );
    expect(platform).toBeDefined();
    api.signalFinished();
  });

  afterEach(() => {
    jest.restoreAllMocks();
    jest.useRealTimers();
  });

  it('clears an already scheduled poll', async () => {
    await Promise.resolve();
    expect(jest.getTimerCount()).toBe(1);
    api.signalShutdown();
    expect(jest.getTimerCount()).toBe(0);
  });

  it('does not reschedule when a refresh finishes after shutdown', async () => {
    api.signalShutdown();
    await Promise.resolve();
    expect(jest.getTimerCount()).toBe(0);
  });
});
