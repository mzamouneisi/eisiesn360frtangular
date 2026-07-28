const base = require('./karma.conf.cjs');
module.exports = function (config) {
  base(config);
  config.set({
    browsers: ['ChromeHeadlessNoSandbox'],
    customLaunchers: {
      ChromeHeadlessNoSandbox: {
        base: 'ChromeHeadless',
        flags: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--headless=new']
      }
    },
    reporters: ['progress', 'coverage'],
    coverageReporter: {
      dir: require('path').join(__dirname, './coverage/esn360'),
      subdir: '.',
      reporters: [
        { type: 'json-summary' },
        { type: 'text-summary' }
      ]
    },
    singleRun: true,
    autoWatch: false,
    restartOnFileChange: false
  });
};
