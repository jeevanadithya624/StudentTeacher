(function () {
    'use strict';

    angular.module('schoolApp')

        // Top-level controller: decides whether to show the login or the records view
        .controller('AppController', ['AuthService', function (AuthService) {
            this.isLoggedIn = function () { return AuthService.isLoggedIn(); };
        }])

        .controller('AuthController', ['AuthService', function (AuthService) {
            var vm = this;
            vm.login = {};
            vm.reg = { designation: 'Student' };
            vm.error = null;
            vm.message = null;
            vm.mode = 'login';
            vm.showPassword = false;

            vm.isLoggedIn = function () { return AuthService.isLoggedIn(); };

            vm.doLogin = function () {
                vm.error = null;
                return AuthService.login(vm.login).then(function () {
                    vm.message = 'Logged in.';
                }, function (err) {
                    vm.error = (err.data && err.data.message) || 'Login failed.';
                });
            };

            vm.doRegister = function () {
                vm.error = null;
                return AuthService.register(vm.reg).then(function () {
                    vm.message = 'Registered. You can log in now.';
                }, function (err) {
                    vm.error = (err.data && err.data.message) || 'Registration failed.';
                });
            };
        }])

        .controller('RecordController', ['RecordService', 'AuthService', function (RecordService, AuthService) {
            var vm = this;
            vm.records = [];
            vm.newRecord = {};
            vm.error = null;
            vm.showAddModal = false;
            vm.searchText = '';

            vm.isLoggedIn = function () { return AuthService.isLoggedIn(); };
            vm.isTeacher = function () { return AuthService.isTeacher(); };
            vm.role = function () { return AuthService.getRole(); };
            vm.name = function () { return AuthService.getName(); };
            vm.logout = function () { AuthService.logout(); vm.records = []; };

            vm.load = function () {
                vm.error = null;
                return RecordService.getAll().then(function (data) {
                    vm.records = data;
                }, function (err) {
                    vm.error = (err.data && err.data.message) || 'Could not load records.';
                });
            };

            vm.add = function () {
                if (!vm.isTeacher()) { return; }
                return RecordService.create(vm.newRecord).then(function (created) {
                    vm.records.push(created);
                    vm.newRecord = {};
                    vm.showAddModal = false;
                }, function (err) {
                    vm.error = (err.data && err.data.message) || 'Could not add record.';
                });
            };

            vm.update = function (rec) {
                if (!vm.isTeacher()) { return; }
                return RecordService.update(rec).catch(function (err) {
                    vm.error = (err.data && err.data.message) || 'Could not update record.';
                });
            };

            vm.remove = function (rec) {
                if (!vm.isTeacher()) { return; }
                return RecordService.remove(rec.id).then(function () {
                    vm.records = vm.records.filter(function (r) { return r.id !== rec.id; });
                }, function (err) {
                    vm.error = (err.data && err.data.message) || 'Could not delete record.';
                });
            };

            if (vm.isLoggedIn()) { vm.load(); }
        }]);
})();