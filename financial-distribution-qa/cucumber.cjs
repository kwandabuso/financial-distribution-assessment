module.exports = {
  default: {
    paths: ['tests/regression/**/*.feature'],
    require: ['tests/regression/support/**/*.js', 'tests/regression/step-definitions/**/*.js'],
    format: ['progress', 'html:reports/task3/cucumber-report.html', 'json:reports/task3/cucumber-report.json']
  }
};
