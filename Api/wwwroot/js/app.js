(function () {
  'use strict';

  angular.module('schoolApp', [])
    .constant('API_BASE', '/api')
    .factory('AuthInterceptor', ['$window', function ($window) {
      return {
        request: function (config) {
          var token = $window.localStorage.getItem('token');
          if (token) {
            config.headers = config.headers || {};
            config.headers.Authorization = 'Bearer ' + token;
          }
          return config;
        }
      };
    }])
    .config(['$httpProvider', function ($httpProvider) {
      $httpProvider.interceptors.push('AuthInterceptor');
    }]);
})();
