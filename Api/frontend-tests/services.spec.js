describe('RecordService', function () {
  var RecordService, $httpBackend;

  beforeEach(module('schoolApp'));
  beforeEach(inject(function (_RecordService_, _$httpBackend_) {
    RecordService = _RecordService_;
    $httpBackend = _$httpBackend_;
  }));
  afterEach(function () {
    $httpBackend.verifyNoOutstandingExpectation();
    $httpBackend.verifyNoOutstandingRequest();
  });

  it('getAll resolves with data on 200 (success)', function () {
    $httpBackend.expectGET('/api/records').respond(200, [{ id: 1, title: 'A' }]);
    var result;
    RecordService.getAll().then(function (d) { result = d; });
    $httpBackend.flush();
    expect(result.length).toBe(1);
    expect(result[0].title).toBe('A');
  });

  it('getAll rejects on 500 (failure)', function () {
    $httpBackend.expectGET('/api/records').respond(500, { message: 'A database error occurred.' });
    var error;
    RecordService.getAll().then(null, function (e) { error = e; });
    $httpBackend.flush();
    expect(error.status).toBe(500);
    expect(error.data.message).toBe('A database error occurred.');
  });

  it('create POSTs the record and returns the created entity', function () {
    $httpBackend.expectPOST('/api/records', { title: 'New' }).respond(201, { id: 5, title: 'New' });
    var created;
    RecordService.create({ title: 'New' }).then(function (d) { created = d; });
    $httpBackend.flush();
    expect(created.id).toBe(5);
  });

  it('remove issues DELETE to /api/records/:id', function () {
    $httpBackend.expectDELETE('/api/records/3').respond(204);
    RecordService.remove(3);
    $httpBackend.flush();
  });
});

describe('AuthService', function () {
  var AuthService, $httpBackend, $window;

  beforeEach(module('schoolApp'));
  beforeEach(inject(function (_AuthService_, _$httpBackend_, _$window_) {
    AuthService = _AuthService_;
    $httpBackend = _$httpBackend_;
    $window = _$window_;
    $window.localStorage.clear();
  }));
  afterEach(function () { $window.localStorage.clear(); });

  it('login stores token and role on success', function () {
    $httpBackend.expectPOST('/api/auth/login').respond(200, { token: 'abc', role: 'Teacher', name: 'Asha' });
    AuthService.login({ email: 'a@b.com', password: 'x' });
    $httpBackend.flush();
    expect(AuthService.isLoggedIn()).toBe(true);
    expect(AuthService.getRole()).toBe('Teacher');
    expect(AuthService.isTeacher()).toBe(true);
  });

  it('login failure (401) does not store a token', function () {
    $httpBackend.expectPOST('/api/auth/login').respond(401, { message: 'Invalid email or password.' });
    var error;
    AuthService.login({ email: 'a@b.com', password: 'bad' }).then(null, function (e) { error = e; });
    $httpBackend.flush();
    expect(error.status).toBe(401);
    expect(AuthService.isLoggedIn()).toBe(false);
  });

  it('isTeacher is false for Student', function () {
    $window.localStorage.setItem('role', 'Student');
    expect(AuthService.isTeacher()).toBe(false);
  });

  it('interceptor adds Bearer token to outgoing requests', inject(function ($http) {
    $window.localStorage.setItem('token', 'tok123');
    $httpBackend.expectGET('/api/records', function (headers) {
      return headers.Authorization === 'Bearer tok123';
    }).respond(200, []);
    $http.get('/api/records');
    $httpBackend.flush();
  }));
});
