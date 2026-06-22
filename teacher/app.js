// ============================================
// 教师端应用
// ============================================

// data.js 已在 index.html 中通过 <script> 标签引入，DB 对象已全局可用
console.log('teacher/app.js 加载，DB 类型：', typeof DB);

function main() {
  let state = {
    page: 'login',  // login | home | classManage | taskManage | dataView
    user: null,
    // 班级管理
    showClassModal: false,
    editingClass: null,
    // 任务管理
    showTaskModal: false,
    editingTask: null,
    // 数据查看
    selectedClassId: '',
  };

  // ========== 渲染入口 ==========
  function render() {
    const app = document.getElementById('app');
    switch (state.page) {
      case 'login': app.innerHTML = renderLogin(); break;
      case 'home': app.innerHTML = renderHome(); break;
      case 'classManage': app.innerHTML = renderClassManage(); break;
      case 'taskManage': app.innerHTML = renderTaskManage(); break;
      case 'dataView': app.innerHTML = renderDataView(); break;
    }
    bindEvents();
  }

  // ========== 登录页 ==========
  function renderLogin() {
    return `
    <div class="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-white px-4">
      <div class="card p-8 w-full max-w-md fade-in">
        <div class="text-center mb-8">
          <div class="w-16 h-16 bg-green-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <i class="fas fa-chalkboard-teacher text-2xl text-green-600"></i>
          </div>
          <h1 class="text-2xl font-bold text-gray-800">树德国际部</h1>
          <p class="text-green-600 font-semibold mt-1">雅思练习平台 · 教师端</p>
        </div>
        <form id="loginForm" class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">用户名</label>
            <input type="text" id="username" class="input-field" placeholder="请输入用户名" required value="teacher" />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">密码</label>
            <input type="password" id="password" class="input-field" placeholder="请输入密码" required value="123456" />
          </div>
          <button type="submit" class="btn-primary w-full py-3 mt-2">登 录</button>
        </form>
        <div class="mt-6 text-center text-sm text-gray-400">
          <p>默认账号：teacher / 123456</p>
          <a href="../student/index.html" class="text-green-600 hover:underline mt-2 inline-block">切换到学生端 →</a>
        </div>
      </div>
    </div>`;
  }

  // ========== 主页 ==========
  function renderHome() {
    const classes = DB.filter('classes', c => c.teacherId === state.user.id);
    const students = DB.filter('students', s => s.classId);
    const records = DB.get('records');
    const tasks = DB.get('tasks');

    return `
    <div class="min-h-screen bg-gray-50">
      <!-- 顶部导航 -->
      <nav class="bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between sticky top-0 z-50">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
            <i class="fas fa-chalkboard-teacher text-green-600"></i>
          </div>
          <div>
            <h1 class="font-bold text-gray-800">树德国际部雅思练习平台</h1>
            <p class="text-xs text-gray-400">教师端</p>
          </div>
        </div>
        <div class="flex items-center gap-4">
          <div class="text-right">
            <p class="font-semibold text-sm text-gray-800">${state.user.name}</p>
          </div>
          <button onclick="logout()" class="text-gray-400 hover:text-red-500 smooth"><i class="fas fa-sign-out-alt"></i></button>
        </div>
      </nav>

      <!-- 侧边栏 + 内容 -->
      <div class="flex">
        <!-- 侧边栏 -->
        <aside class="w-64 bg-white border-r border-gray-100 min-h-[calc(100vh-73px)] p-4 hidden md:block">
          <nav class="space-y-1">
            <div class="nav-link ${state.page === 'home' ? 'active' : ''}" onclick="goPage('home')">
              <i class="fas fa-home w-6"></i> 工作台
            </div>
            <div class="nav-link ${state.page === 'classManage' ? 'active' : ''}" onclick="goPage('classManage')">
              <i class="fas fa-users w-6"></i> 班级管理
            </div>
            <div class="nav-link ${state.page === 'taskManage' ? 'active' : ''}" onclick="goPage('taskManage')">
              <i class="fas fa-tasks w-6"></i> 任务管理
            </div>
            <div class="nav-link ${state.page === 'dataView' ? 'active' : ''}" onclick="goPage('dataView')">
              <i class="fas fa-chart-bar w-6"></i> 数据查看
            </div>
          </nav>
        </aside>

        <!-- 移动端底部导航 -->
        <div class="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 flex justify-around p-3 md:hidden z-50">
          <button onclick="goPage('home')" class="flex flex-col items-center text-xs ${state.page === 'home' ? 'text-green-600' : 'text-gray-400'}"><i class="fas fa-home text-lg"></i>工作台</button>
          <button onclick="goPage('classManage')" class="flex flex-col items-center text-xs ${state.page === 'classManage' ? 'text-green-600' : 'text-gray-400'}"><i class="fas fa-users text-lg"></i>班级</button>
          <button onclick="goPage('taskManage')" class="flex flex-col items-center text-xs ${state.page === 'taskManage' ? 'text-green-600' : 'text-gray-400'}"><i class="fas fa-tasks text-lg"></i>任务</button>
          <button onclick="goPage('dataView')" class="flex flex-col items-center text-xs ${state.page === 'dataView' ? 'text-green-600' : 'text-gray-400'}"><i class="fas fa-chart-bar text-lg"></i>数据</button>
        </div>

        <!-- 主内容 -->
        <div class="flex-1 p-8 max-w-5xl fade-in">
          <!-- 统计概览 -->
          <div class="grid grid-cols-4 gap-5 mb-8">
            <div class="card p-5">
              <div class="flex items-center gap-3 mb-2">
                <div class="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
                  <i class="fas fa-users text-green-600"></i>
                </div>
              </div>
              <p class="text-2xl font-bold text-gray-800">${classes.length}</p>
              <p class="text-sm text-gray-500">班级数</p>
            </div>
            <div class="card p-5">
              <div class="flex items-center gap-3 mb-2">
                <div class="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center">
                  <i class="fas fa-user-graduate text-purple-600"></i>
                </div>
              </div>
              <p class="text-2xl font-bold text-gray-800">${students.length}</p>
              <p class="text-sm text-gray-500">学生数</p>
            </div>
            <div class="card p-5">
              <div class="flex items-center gap-3 mb-2">
                <div class="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                  <i class="fas fa-tasks text-blue-600"></i>
                </div>
              </div>
              <p class="text-2xl font-bold text-gray-800">${tasks.length}</p>
              <p class="text-sm text-gray-500">任务数</p>
            </div>
            <div class="card p-5">
              <div class="flex items-center gap-3 mb-2">
                <div class="w-10 h-10 bg-orange-100 rounded-xl flex items-center justify-center">
                  <i class="fas fa-clipboard-check text-orange-600"></i>
                </div>
              </div>
              <p class="text-2xl font-bold text-gray-800">${records.length}</p>
              <p class="text-sm text-gray-500">练习次数</p>
            </div>
          </div>

          <!-- 快捷操作 -->
          <div class="grid grid-cols-2 gap-5 mb-8">
            <div class="card p-6 cursor-pointer hover:border-green-300 border-2 border-transparent smooth" onclick="goPage('classManage')">
              <div class="flex items-center gap-4">
                <div class="w-14 h-14 bg-green-100 rounded-2xl flex items-center justify-center">
                  <i class="fas fa-user-plus text-xl text-green-600"></i>
                </div>
                <div>
                  <h3 class="font-bold text-gray-800">创建班级</h3>
                  <p class="text-sm text-gray-500 mt-1">管理学生班级</p>
                </div>
              </div>
            </div>
            <div class="card p-6 cursor-pointer hover:border-green-300 border-2 border-transparent smooth" onclick="goPage('taskManage')">
              <div class="flex items-center gap-4">
                <div class="w-14 h-14 bg-blue-100 rounded-2xl flex items-center justify-center">
                  <i class="fas fa-plus-circle text-xl text-blue-600"></i>
                </div>
                <div>
                  <h3 class="font-bold text-gray-800">布置任务</h3>
                  <p class="text-sm text-gray-500 mt-1">创建新的练习任务</p>
                </div>
              </div>
            </div>
          </div>

          <!-- 最近任务 -->
          <div class="card p-6">
            <div class="flex items-center justify-between mb-4">
              <h3 class="font-bold text-gray-800">最近任务</h3>
              <button class="text-green-600 text-sm hover:underline" onclick="goPage('taskManage')">查看全部</button>
            </div>
            ${tasks.length === 0 ? '<p class="text-gray-400 text-center py-8">暂无任务，快去布置吧！</p>' :
              `<div class="space-y-3">
                ${tasks.slice(-5).reverse().map(t => {
                  const wl = DB.find('wordlists', w => w.id === t.wordlistId);
                  const cls = DB.find('classes', c => c.id === t.classId);
                  return `<div class="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                    <div>
                      <p class="font-medium text-gray-800">${t.title}</p>
                      <p class="text-xs text-gray-400">${wl?.name || ''} · ${cls?.name || ''}</p>
                    </div>
                    <span class="badge ${t.type === 'all' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'}">${getTypeName(t.type)}</span>
                  </div>`;
                }).join('')}
              </div>`
            }
          </div>
        </div>
      </div>
    </div>`;
  }

  // ========== 班级管理 ==========
  function renderClassManage() {
    const classes = DB.filter('classes', c => c.teacherId === state.user.id);
    return `
    <div class="min-h-screen bg-gray-50">
      ${renderTeacherNav('classManage')}
      <div class="max-w-5xl mx-auto px-6 py-8 fade-in">
        <div class="flex items-center justify-between mb-6">
          <h2 class="text-2xl font-bold text-gray-800">班级管理</h2>
          <button class="btn-primary" onclick="openClassModal()"><i class="fas fa-plus mr-2"></i>创建班级</button>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
          ${classes.map(c => {
            const students = DB.filter('students', s => s.classId === c.id);
            return `<div class="card p-6 fade-in">
              <div class="flex items-center justify-between mb-4">
                <h3 class="font-bold text-gray-800 text-lg">${c.name}</h3>
                <div class="flex gap-2">
                  <button class="text-blue-500 hover:text-blue-700" onclick="openClassModal('${c.id}')"><i class="fas fa-edit"></i></button>
                  <button class="text-red-400 hover:text-red-600" onclick="deleteClass('${c.id}')"><i class="fas fa-trash-alt"></i></button>
                </div>
              </div>
              <p class="text-sm text-gray-500 mb-4">创建于 ${c.createdAt}</p>
              <div class="flex items-center gap-2">
                <span class="badge bg-green-100 text-green-700"><i class="fas fa-user-graduate mr-1"></i> ${students.length} 名学生</span>
              </div>
              <!-- 学生列表 -->
              <div class="mt-4 pt-4 border-t border-gray-100">
                <p class="text-sm font-semibold text-gray-600 mb-2">学生列表</p>
                ${students.length === 0 ? '<p class="text-sm text-gray-400">暂无学生</p>' :
                  students.map(s => `<div class="flex items-center justify-between py-2">
                    <span class="text-sm text-gray-700">${s.name} (${s.username})</span>
                    <button class="text-red-400 hover:text-red-600 text-sm" onclick="deleteStudent('${s.id}')">移除</button>
                  </div>`).join('')}
                <button class="btn-outline w-full mt-3 text-sm py-2" onclick="openAddStudentModal('${c.id}')"><i class="fas fa-plus mr-1"></i>添加学生</button>
              </div>
            </div>`;
          }).join('')}
          ${classes.length === 0 ? `<div class="col-span-full card p-12 text-center"><p class="text-gray-400">暂无班级，点击"创建班级"开始</p></div>` : ''}
        </div>
      </div>
      ${state.showClassModal ? renderClassModal() : ''}
      ${state.showAddStudentModal ? renderAddStudentModal() : ''}
    </div>`;
  }

  function renderClassModal() {
    const cls = state.editingClass ? DB.find('classes', c => c.id === state.editingClass) : null;
    return `
    <div class="modal-overlay" onclick="closeModal()">
      <div class="modal-content fade-in" onclick="event.stopPropagation()">
        <h3 class="text-xl font-bold text-gray-800 mb-6">${cls ? '编辑班级' : '创建班级'}</h3>
        <form id="classForm" class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">班级名称</label>
            <input type="text" id="className" class="input-field" placeholder="如：雅思A班" value="${cls ? cls.name : ''}" required />
          </div>
          <div class="flex gap-3 mt-6">
            <button type="submit" class="btn-primary flex-1">${cls ? '保存' : '创建'}</button>
            <button type="button" class="btn-outline flex-1" onclick="closeModal()">取消</button>
          </div>
        </form>
      </div>
    </div>`;
  }

  function renderAddStudentModal() {
    return `
    <div class="modal-overlay" onclick="closeModal()">
      <div class="modal-content fade-in" onclick="event.stopPropagation()">
        <h3 class="text-xl font-bold text-gray-800 mb-6">添加学生</h3>
        <form id="studentForm" class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">学生姓名</label>
            <input type="text" id="studentName" class="input-field" placeholder="请输入姓名" required />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">用户名</label>
            <input type="text" id="studentUsername" class="input-field" placeholder="登录用户名" required />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">密码</label>
            <input type="password" id="studentPassword" class="input-field" placeholder="默认密码" value="123456" required />
          </div>
          <div class="flex gap-3 mt-6">
            <button type="submit" class="btn-primary flex-1">添加</button>
            <button type="button" class="btn-outline flex-1" onclick="closeModal()">取消</button>
          </div>
        </form>
      </div>
    </div>`;
  }

  // ========== 任务管理 ==========
  function renderTaskManage() {
    const tasks = DB.get('tasks');
    const classes = DB.filter('classes', c => c.teacherId === state.user.id);
    const wordlists = DB.get('wordlists');
    return `
    <div class="min-h-screen bg-gray-50">
      ${renderTeacherNav('taskManage')}
      <div class="max-w-5xl mx-auto px-6 py-8 fade-in">
        <div class="flex items-center justify-between mb-6">
          <h2 class="text-2xl font-bold text-gray-800">任务管理</h2>
          <button class="btn-primary" onclick="openTaskModal()"><i class="fas fa-plus mr-2"></i>布置任务</button>
        </div>
        <div class="space-y-4">
          ${tasks.length === 0 ? `<div class="card p-12 text-center"><p class="text-gray-400">暂无任务，点击"布置任务"开始</p></div>` :
            tasks.map(t => {
              const wl = DB.find('wordlists', w => w.id === t.wordlistId);
              const classNames = t.classIds ? t.classIds.map(cid => {
                const c = DB.find('classes', c => c.id === cid);
                return c ? c.name : '';
              }).filter(Boolean).join(', ') : '';
              const submitCount = DB.filter('records', r => r.taskId === t.id).length;
              const typeNames = t.types ? t.types.map(tp => getTypeName(tp)).join(', ') : getTypeName(t.type);
              return `<div class="card p-6 fade-in">
                <div class="flex items-center justify-between">
                  <div class="flex-1">
                    <h3 class="font-bold text-gray-800 text-lg">${t.title}</h3>
                    ${t.description ? `<p class="text-sm text-gray-500 mt-1">${t.description}</p>` : ''}
                    <div class="flex items-center flex-wrap gap-2 mt-3">
                      <span class="badge bg-green-100 text-green-700"><i class="fas fa-book mr-1"></i> ${wl?.name || '未知'}</span>
                      <span class="badge bg-blue-100 text-blue-700"><i class="fas fa-users mr-1"></i> ${classNames || '未知'}</span>
                      <span class="badge bg-purple-100 text-purple-700"><i class="fas fa-list mr-1"></i> ${typeNames}</span>
                      ${t.dueDate ? `<span class="badge bg-orange-100 text-orange-700"><i class="fas fa-clock mr-1"></i> 截止：${t.dueDate}</span>` : ''}
                      ${t.timeLimit ? `<span class="badge bg-red-100 text-red-700"><i class="fas fa-hourglass-half mr-1"></i> 限时：${t.timeLimit}分钟</span>` : ''}
                      ${t.attemptLimit ? `<span class="badge bg-yellow-100 text-yellow-700"><i class="fas fa-redo mr-1"></i> 限${t.attemptLimit}次</span>` : ''}
                    </div>
                    <p class="text-sm text-gray-400 mt-2">已提交：${submitCount} 人 · 创建于 ${t.createdAt}</p>
                  </div>
                  <div class="flex gap-2 ml-4">
                    <button class="text-blue-500 hover:text-blue-700" onclick="openTaskModal('${t.id}')"><i class="fas fa-edit"></i></button>
                    <button class="text-red-400 hover:text-red-600" onclick="deleteTask('${t.id}')"><i class="fas fa-trash-alt"></i></button>
                  </div>
                </div>
              </div>`;
            }).join('')}
        </div>
      </div>
      ${state.showTaskModal ? renderTaskModal() : ''}
    </div>`;
  }

  function renderTaskModal() {
    const task = state.editingTask ? DB.find('tasks', t => t.id === state.editingTask) : null;
    const classes = DB.filter('classes', c => c.teacherId === state.user.id);
    const wordlists = DB.get('wordlists');
    const selectedClassIds = task ? (task.classIds || [task.classId]) : [];
    const selectedTypes = task ? (task.types || [task.type]) : ['all'];
    return `
    <div class="modal-overlay" onclick="closeModal()">
      <div class="modal-content fade-in" onclick="event.stopPropagation()" style="max-width: 650px;">
        <h3 class="text-xl font-bold text-gray-800 mb-6">${task ? '编辑任务' : '布置任务'}</h3>
        <form id="taskForm" class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">任务名称 <span class="text-red-500">*</span></label>
            <input type="text" id="taskTitle" class="input-field" placeholder="如：Unit 1 词汇练习" value="${task ? task.title : ''}" required />
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">任务描述</label>
            <textarea id="taskDesc" class="input-field" rows="3" placeholder="可选：输入任务说明、要求等">${task ? (task.description || '') : ''}</textarea>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">选择词表 <span class="text-red-500">*</span></label>
            <select id="taskWordlist" class="input-field" required>
              <option value="">请选择词表</option>
              ${wordlists.map(wl => `<option value="${wl.id}" ${task && task.wordlistId === wl.id ? 'selected' : ''}>${wl.name}</option>`).join('')}
            </select>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">选择班级 <span class="text-red-500">*</span></label>
            <div class="border border-gray-200 rounded-xl p-4 max-h-32 overflow-y-auto space-y-2">
              ${classes.map(c => `<label class="flex items-center gap-2 cursor-pointer hover:bg-gray-50 p-2 rounded-lg">
                <input type="checkbox" value="${c.id}" class="task-class-checkbox" ${selectedClassIds.includes(c.id) ? 'checked' : ''} />
                <span class="text-sm text-gray-700">${c.name}</span>
              </label>`).join('')}
            </div>
            ${classes.length === 0 ? '<p class="text-red-500 text-sm mt-1">请先创建班级</p>' : ''}
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">练习题型 <span class="text-red-500">*</span></label>
            <div class="space-y-2">
              <label class="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" value="all" class="task-type-checkbox" ${selectedTypes.includes('all') ? 'checked' : ''} onchange="toggleAllTypes(this)" />
                <span class="text-sm text-gray-700">全部题型</span>
              </label>
              <div class="ml-6 space-y-2">
                <label class="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" value="match" class="task-type-checkbox" ${selectedTypes.includes('match') && !selectedTypes.includes('all') ? 'checked' : ''} />
                  <span class="text-sm text-gray-700">中英匹配</span>
                </label>
                <label class="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" value="link" class="task-type-checkbox" ${selectedTypes.includes('link') && !selectedTypes.includes('all') ? 'checked' : ''} />
                  <span class="text-sm text-gray-700">连连看</span>
                </label>
                <label class="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" value="dictation" class="task-type-checkbox" ${selectedTypes.includes('dictation') && !selectedTypes.includes('all') ? 'checked' : ''} />
                  <span class="text-sm text-gray-700">听音写词</span>
                </label>
                <label class="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" value="fillBlank" class="task-type-checkbox" ${selectedTypes.includes('fillBlank') && !selectedTypes.includes('all') ? 'checked' : ''} />
                  <span class="text-sm text-gray-700">段落填空</span>
                </label>
              </div>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">截止日期</label>
              <input type="date" id="taskDueDate" class="input-field" value="${task ? task.dueDate : ''}" />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">时间限制（分钟）</label>
              <input type="number" id="taskTimeLimit" class="input-field" placeholder="可选，0表示不限" value="${task ? (task.timeLimit || '') : ''}" min="0" />
            </div>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">练习次数限制</label>
            <input type="number" id="taskAttemptLimit" class="input-field" placeholder="可选，0表示不限" value="${task ? (task.attemptLimit || '') : ''}" min="0" />
            <p class="text-xs text-gray-400 mt-1">限制学生可以完成的次数，0或留空表示不限</p>
          </div>

          <div class="flex gap-3 mt-6">
            <button type="submit" class="btn-primary flex-1">${task ? '保存' : '布置'}</button>
            <button type="button" class="btn-outline flex-1" onclick="closeModal()">取消</button>
          </div>
        </form>
      </div>
    </div>`;
  }

  // 题型选择逻辑
  window.toggleAllTypes = (checkbox) => {
    const typeCheckboxes = document.querySelectorAll('.task-type-checkbox');
    if (checkbox.checked) {
      typeCheckboxes.forEach(cb => {
        if (cb.value !== 'all') cb.checked = false;
      });
    }
  };

  window.onTypeCheckboxChange = () => {
    const allCheckbox = document.querySelector('.task-type-checkbox[value="all"]');
    const otherCheckboxes = document.querySelectorAll('.task-type-checkbox:not([value="all"])');
    const anyOtherChecked = Array.from(otherCheckboxes).some(cb => cb.checked);
    if (allCheckbox) allCheckbox.checked = !anyOtherChecked;
  };

  // ========== 数据查看 ==========
  function renderDataView() {
    const classes = DB.filter('classes', c => c.teacherId === state.user.id);
    const records = DB.get('records');
    const students = DB.get('students');

    // 筛选
    const filtered = records.filter(r => {
      if (state.selectedClassId) {
        const student = DB.find('students', s => s.id === r.studentId);
        if (!student || student.classId !== state.selectedClassId) return false;
      }
      return true;
    });

    // 统计
    const avgScore = filtered.length ? Math.round(filtered.reduce((s, r) => s + r.score, 0) / filtered.length) : 0;

    return `
    <div class="min-h-screen bg-gray-50">
      ${renderTeacherNav('dataView')}
      <div class="max-w-5xl mx-auto px-6 py-8 fade-in">
        <h2 class="text-2xl font-bold text-gray-800 mb-6">数据查看</h2>

        <!-- 筛选 -->
        <div class="card p-5 mb-6">
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">筛选班级</label>
              <select class="input-field" onchange="state.selectedClassId=this.value; render()">
                <option value="">全部班级</option>
                ${classes.map(c => `<option value="${c.id}" ${state.selectedClassId === c.id ? 'selected' : ''}>${c.name}</option>`).join('')}
              </select>
            </div>
            <div class="flex items-end">
              <button class="btn-outline w-full" onclick="state.selectedClassId=''; render()">重置筛选</button>
            </div>
          </div>
        </div>

        <!-- 统计 -->
        <div class="grid grid-cols-3 gap-5 mb-6">
          <div class="card p-5">
            <p class="text-2xl font-bold text-gray-800">${filtered.length}</p>
            <p class="text-sm text-gray-500">练习总数</p>
          </div>
          <div class="card p-5">
            <p class="text-2xl font-bold ${avgScore >= 80 ? 'text-green-600' : avgScore >= 60 ? 'text-yellow-600' : 'text-red-500'}">${avgScore}</p>
            <p class="text-sm text-gray-500">平均分</p>
          </div>
          <div class="card p-5">
            <p class="text-2xl font-bold text-gray-800">${new Set(filtered.map(r => r.studentId)).size}</p>
            <p class="text-sm text-gray-500">参与学生</p>
          </div>
        </div>

        <!-- 记录表格 -->
        <div class="card overflow-hidden">
          <div class="overflow-x-auto">
            <table class="w-full">
              <thead><tr class="bg-gray-50">
                <th class="table-th">学生</th><th class="table-th">词表</th><th class="table-th">分数</th><th class="table-th">用时</th><th class="table-th">日期</th>
              </tr></thead>
              <tbody>
                ${filtered.length === 0 ? `<tr><td colspan="5" class="table-td text-center text-gray-400 py-8">暂无数据</td></tr>` :
                  filtered.sort((a, b) => b.createdAt.localeCompare(a.createdAt)).map(r => {
                    const student = DB.find('students', s => s.id === r.studentId);
                    const wl = DB.find('wordlists', w => w.id === r.wordlistId);
                    return `<tr class="hover:bg-gray-50 smooth">
                      <td class="table-td font-medium">${student?.name || '未知'}</td>
                      <td class="table-td">${wl?.name || '未知'}</td>
                      <td class="table-td"><span class="font-bold ${r.score >= 80 ? 'text-green-600' : r.score >= 60 ? 'text-yellow-600' : 'text-red-500'}">${r.score}</span>/100</td>
                      <td class="table-td text-gray-500">${Math.floor(r.timeSpent / 60)}分${r.timeSpent % 60}秒</td>
                      <td class="table-td text-gray-500">${r.createdAt}</td>
                    </tr>`;
                  }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>`;
  }

  // ========== 通用导航 ==========
  function renderTeacherNav(activePage) {
    return `
    <nav class="bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between sticky top-0 z-50">
      <div class="flex items-center gap-3">
        <div class="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
          <i class="fas fa-chalkboard-teacher text-green-600"></i>
        </div>
        <div>
          <h1 class="font-bold text-gray-800">树德国际部雅思练习平台</h1>
          <p class="text-xs text-gray-400">教师端</p>
        </div>
      </div>
      <button onclick="logout()" class="text-gray-400 hover:text-red-500 smooth"><i class="fas fa-sign-out-alt"></i></button>
    </nav>
    <nav class="bg-white border-b border-gray-100 px-6 py-2 flex gap-1 overflow-x-auto">
      <div class="${activePage === 'home' ? 'nav-link active' : 'nav-link'}" onclick="goPage('home')"><i class="fas fa-home w-5"></i> 工作台</div>
      <div class="${activePage === 'classManage' ? 'nav-link active' : 'nav-link'}" onclick="goPage('classManage')"><i class="fas fa-users w-5"></i> 班级管理</div>
      <div class="${activePage === 'taskManage' ? 'nav-link active' : 'nav-link'}" onclick="goPage('taskManage')"><i class="fas fa-tasks w-5"></i> 任务管理</div>
      <div class="${activePage === 'dataView' ? 'nav-link active' : 'nav-link'}" onclick="goPage('dataView')"><i class="fas fa-chart-bar w-5"></i> 数据查看</div>
    </nav>`;
  }

  // ========== 事件绑定 ==========
  function bindEvents() {
    // 登录
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
      loginForm.addEventListener('submit', e => {
        e.preventDefault();
        const username = document.getElementById('username').value.trim();
        const password = document.getElementById('password').value.trim();
        const teacher = DB.find('teachers', t => t.username === username && t.password === password);
        if (teacher) {
          state.user = teacher;
          state.page = 'home';
          render();
        } else {
          alert('用户名或密码错误！');
        }
      });
    }

    // 班级表单
    const classForm = document.getElementById('classForm');
    if (classForm) {
      classForm.addEventListener('submit', e => {
        e.preventDefault();
        const name = document.getElementById('className').value.trim();
        if (state.editingClass) {
          DB.update('classes', c => c.id === state.editingClass, { name });
        } else {
          DB.insert('classes', { id: DB.genId('c'), name, teacherId: state.user.id, createdAt: new Date().toISOString().split('T')[0] });
        }
        closeModal();
        render();
      });
    }

    // 学生表单
    const studentForm = document.getElementById('studentForm');
    if (studentForm) {
      studentForm.addEventListener('submit', e => {
        e.preventDefault();
        const name = document.getElementById('studentName').value.trim();
        const username = document.getElementById('studentUsername').value.trim();
        const password = document.getElementById('studentPassword').value.trim();
        if (DB.find('students', s => s.username === username)) {
          alert('用户名已存在！'); return;
        }
        DB.insert('students', {
          id: DB.genId('s'), username, password, name,
          classId: state.currentClassId
        });
        closeModal();
        render();
      });
    }

    // 任务表单
    const taskForm = document.getElementById('taskForm');
    if (taskForm) {
      taskForm.addEventListener('submit', e => {
        e.preventDefault();
        const title = document.getElementById('taskTitle').value.trim();
        const description = document.getElementById('taskDesc')?.value.trim() || '';
        const wordlistId = document.getElementById('taskWordlist').value;
        const dueDate = document.getElementById('taskDueDate').value;
        const timeLimit = parseInt(document.getElementById('taskTimeLimit')?.value) || 0;
        const attemptLimit = parseInt(document.getElementById('taskAttemptLimit')?.value) || 0;

        // 获取选中的班级
        const classCheckboxes = document.querySelectorAll('.task-class-checkbox:checked');
        const classIds = Array.from(classCheckboxes).map(cb => cb.value);

        // 获取选中的题型
        const typeCheckboxes = document.querySelectorAll('.task-type-checkbox:checked');
        const types = Array.from(typeCheckboxes).map(cb => cb.value);

        if (classIds.length === 0) { alert('请至少选择一个班级！'); return; }
        if (types.length === 0) { alert('请至少选择一个题型！'); return; }

        if (state.editingTask) {
          DB.update('tasks', t => t.id === state.editingTask, {
            title, description, wordlistId, classIds, types,
            type: types.includes('all') ? 'all' : types[0],
            classId: classIds[0],
            dueDate, timeLimit: timeLimit || null, attemptLimit: attemptLimit || null
          });
        } else {
          DB.insert('tasks', {
            id: DB.genId('tk'),
            title, description, wordlistId,
            classIds, types,
            type: types.includes('all') ? 'all' : types[0],
            classId: classIds[0],
            teacherId: state.user.id,
            dueDate,
            timeLimit: timeLimit || null,
            attemptLimit: attemptLimit || null,
            createdAt: new Date().toISOString().split('T')[0]
          });
        }
        closeModal();
        render();
      });

      // 题型复选框逻辑
      const typeCheckboxes = taskForm.querySelectorAll('.task-type-checkbox');
      typeCheckboxes.forEach(cb => {
        cb.addEventListener('change', () => {
          const allCb = taskForm.querySelector('.task-type-checkbox[value="all"]');
          const otherCbs = taskForm.querySelectorAll('.task-type-checkbox:not([value="all"])');
          if (cb.value === 'all' && cb.checked) {
            otherCbs.forEach(ocb => ocb.checked = false);
          } else if (cb.value !== 'all' && cb.checked && allCb) {
            allCb.checked = false;
          }
        });
      });
    }
  }

  // ========== 全局函数 ==========
  window.goPage = (page) => { state.page = page; render(); };
  window.logout = () => { state.user = null; state.page = 'login'; render(); };

  // 班级
  window.openClassModal = (classId) => {
    state.showClassModal = true;
    state.editingClass = classId || null;
    render();
  };
  window.deleteClass = (id) => {
    if (confirm('确定删除该班级？')) {
      DB.remove('classes', c => c.id === id);
      DB.update('students', s => s.classId === id, { classId: null });
      render();
    }
  };
  window.openAddStudentModal = (classId) => {
    state.showAddStudentModal = true;
    state.currentClassId = classId;
    render();
  };
  window.deleteStudent = (id) => {
    if (confirm('确定移除该学生？')) { DB.remove('students', s => s.id === id); render(); }
  };

  // 任务
  window.openTaskModal = (taskId) => {
    state.showTaskModal = true;
    state.editingTask = taskId || null;
    render();
  };
  window.deleteTask = (id) => {
    if (confirm('确定删除该任务？')) { DB.remove('tasks', t => t.id === id); render(); }
  };

  // 关闭弹窗
  window.closeModal = () => {
    state.showClassModal = false;
    state.showTaskModal = false;
    state.showAddStudentModal = false;
    state.editingClass = null;
    state.editingTask = null;
    render();
  };

  function getTypeName(type) {
    const map = { all: '全部', match: '中英匹配', link: '连连看', dictation: '听音写词', fillBlank: '段落填空' };
    return map[type] || type;
  }

  // ========== 初始化 ==========
  // 确保词汇数据已加载
  DB.ensureWordsLoaded(function(words) {
    console.log('[教师端] 词汇数据就绪，共 ' + words.length + ' 个词汇');
    render();
  });
}

// 页面加载后初始化
if (typeof DB !== 'undefined') {
  main();
} else {
  console.error('DB 对象未定义！请检查 data.js 是否正确引入。');
  alert('数据加载失败，请检查 data.js 文件！');
}