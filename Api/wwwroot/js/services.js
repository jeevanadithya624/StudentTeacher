(function () {
  'use strict';

  angular.module('schoolApp')
    .service('AuthService', ['$http', '$window', 'API_BASE', function ($http, $window, API_BASE) {
      var store = $window.localStorage;

      this.login = function (creds) {
        return $http.post(API_BASE + '/auth/login', creds).then(function (res) {
          store.setItem('token', res.data.token);
          store.setItem('role', res.data.role);
          store.setItem('name', res.data.name);
          return res.data;
        });
      };
      this.register = function (data) {
        return $http.post(API_BASE + '/auth/register', data).then(function (res) { return res.data; });
      };
      this.logout = function () { store.clear(); };
      this.isLoggedIn = function () { return !!store.getItem('token'); };
      this.getRole = function () { return store.getItem('role'); };
      this.getName = function () { return store.getItem('name'); };
      this.isTeacher = function () { return this.getRole() === 'Teacher'; };
    }])

    .service('RecordService', ['$http', 'API_BASE', function ($http, API_BASE) {
      var url = API_BASE + '/records';
      this.getAll = function () { return $http.get(url).then(function (r) { return r.data; }); };
      this.create = function (rec) { return $http.post(url, rec).then(function (r) { return r.data; }); };
      this.update = function (rec) { return $http.put(url + '/' + rec.id, rec); };
      this.remove = function (id) { return $http.delete(url + '/' + id); };
    }]);
})();
