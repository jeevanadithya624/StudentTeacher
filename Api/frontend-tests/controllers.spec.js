describe('RecordController', function () {
  var $controller, $rootScope, $q, $compile, $window, recordServiceMock, scope;

  beforeEach(module('schoolApp'));
  beforeEach(inject(function (_$controller_, _$rootScope_, _$q_, _$compile_, _$window_) {
    $controller = _$controller_; $rootScope = _$rootScope_; $q = _$q_;
    $compile = _$compile_; $window = _$window_;
    $window.localStorage.clear();
    $window.localStorage.setItem('token', 'tok');
    scope = $rootScope.$new();
    recordServiceMock = jasmine.createSpyObj('RecordService', ['getAll', 'create', 'update', 'remove']);
  }));
  afterEach(function () { $window.localStorage.clear(); });

  function build(role) {
    $window.localStorage.setItem('role', role);
    return $controller('RecordController', { RecordService: recordServiceMock });
  }

  it('loads records on init (success)', function () {
    recordServiceMock.getAll.and.returnValue($q.resolve([{ id: 1, title: 'A' }]));
    var vm = build('Student');
    $rootScope.$digest();
    expect(vm.records.length).toBe(1);
    expect(vm.error).toBeNull();
  });

  it('sets an error message when loading fails', function () {
    recordServiceMock.getAll.and.returnValue($q.reject({ data: { message: 'A database error occurred.' } }));
    var vm = build('Student');
    $rootScope.$digest();
    expect(vm.records.length).toBe(0);
    expect(vm.error).toBe('A database error occurred.');
  });

  it('falls back to a default message when the error has no body', function () {
    recordServiceMock.getAll.and.returnValue($q.reject({ data: null }));
    var vm = build('Student');
    $rootScope.$digest();
    expect(vm.error).toBe('Could not load records.');
  });

  it('Teacher can add a record', function () {
    recordServiceMock.getAll.and.returnValue($q.resolve([]));
    recordServiceMock.create.and.returnValue($q.resolve({ id: 9, title: 'New' }));
    var vm = build('Teacher');
    vm.newRecord = { title: 'New' };
    vm.add();
    $rootScope.$digest();
    expect(recordServiceMock.create).toHaveBeenCalled();
    expect(vm.records.length).toBe(1);
  });

  it('Student cannot add or delete (service never called)', function () {
    recordServiceMock.getAll.and.returnValue($q.resolve([]));
    var vm = build('Student');
    vm.add();
    vm.remove({ id: 1 });
    expect(recordServiceMock.create).not.toHaveBeenCalled();
    expect(recordServiceMock.remove).not.toHaveBeenCalled();
  });

  // ---- Role-based UI visibility ----
  function render(vm) {
    scope.vm = vm;
    var el = $compile(
      '<div>' +
      '<button class="add-btn" ng-if="vm.isTeacher()">Add</button>' +
      '<button class="delete-btn" ng-if="vm.isTeacher()">Delete</button>' +
      '</div>')(scope);
    scope.$digest();
    return el;
  }

  it('Teacher sees Add and Delete controls', function () {
    recordServiceMock.getAll.and.returnValue($q.resolve([]));
    var el = render(build('Teacher'));
    expect(el[0].querySelector('.add-btn')).not.toBeNull();
    expect(el[0].querySelector('.delete-btn')).not.toBeNull();
  });

  it('Student does NOT see Add or Delete controls (read-only)', function () {
    recordServiceMock.getAll.and.returnValue($q.resolve([]));
    var el = render(build('Student'));
    expect(el[0].querySelector('.add-btn')).toBeNull();
    expect(el[0].querySelector('.delete-btn')).toBeNull();
  });
});

describe('AuthController', function () {
  var $controller, $rootScope, $q, authMock;

  beforeEach(module('schoolApp'));
  beforeEach(inject(function (_$controller_, _$rootScope_, _$q_) {
    $controller = _$controller_; $rootScope = _$rootScope_; $q = _$q_;
    authMock = jasmine.createSpyObj('AuthService', ['login', 'register', 'isLoggedIn']);
  }));

  it('doLogin success sets message and clears error', function () {
    authMock.login.and.returnValue($q.resolve({ token: 't' }));
    var vm = $controller('AuthController', { AuthService: authMock });
    vm.doLogin(); $rootScope.$digest();
    expect(vm.message).toBe('Logged in.');
    expect(vm.error).toBeNull();
  });

  it('doLogin failure shows server message', function () {
    authMock.login.and.returnValue($q.reject({ data: { message: 'Invalid email or password.' } }));
    var vm = $controller('AuthController', { AuthService: authMock });
    vm.doLogin(); $rootScope.$digest();
    expect(vm.error).toBe('Invalid email or password.');
  });
});
