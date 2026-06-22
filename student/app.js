// ============================================
// 学生端应用
// ============================================

// 工具函数
function escapeHtml(str) {
  if (!str) return '';
  var div = document.createElement('div');
  div.appendChild(document.createTextNode(str));
  return div.innerHTML;
}

// data.js 已在 index.html 中通过 <script> 标签引入，DB 对象已全局可用
console.log('app.js 加载，DB 类型：', typeof DB);

function main() {
  console.log('main() 执行，DB 类型：', typeof DB);
  console.log('students 数量：', DB.get('students').length);
  let state = {
    page: 'login',  // login | home | wordlist | practice | result | vocabBook
    user: null,
    wordlists: [],
    currentWordlist: null,
    practiceWords: [],
    practiceType: 'all', // all | match | link | dictation | fillBlank
    currentQuestion: 0,
    answers: [],
    startTime: 0,
    vocabBook: [],
    // 连连看专用
    linkSelected: null,
    linkMatched: [],
    linkPairs: [],
    // 听音写词专用
    dictationIndex: 0,
    dictationAnswers: [],
    // 段落填空专用
    fillBlankText: '',
    fillBlankBlanks: [],
    fillBlankAnswers: []
  };

  // ========== 渲染入口 ==========
  function render() {
    try {
      const app = document.getElementById('app');
      if (!app) return;
      var html = '';
      switch (state.page) {
        case 'login': html = renderLogin(); break;
        case 'home': html = renderHome(); break;
        case 'wordlist': html = renderWordlist(); break;
        case 'practice': html = renderPractice(); break;
        case 'result': html = renderResult(); break;
        case 'vocabBook': html = renderVocabBook(); break;
      }
      app.innerHTML = html;
      window.scrollTo(0, 0);
      bindEvents();
    } catch(e) {
      console.error('render() 错误:', e);
      document.getElementById('app').innerHTML = '<div class="p-8 text-red-500">渲染错误：' + e.message + '<br><button onclick="location.reload()" class="btn-primary mt-4">刷新页面</button></div>';
    }
  }

  // ========== 登录页 ==========
  function renderLogin() {
    return `
    <div class="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-white px-4">
      <div class="card p-8 w-full max-w-md fade-in">
        <div class="text-center mb-8">
          <div class="w-16 h-16 bg-green-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <i class="fas fa-book-open text-2xl text-green-600"></i>
          </div>
          <h1 class="text-2xl font-bold text-gray-800">树德国际部</h1>
          <p class="text-green-600 font-semibold mt-1">雅思练习平台 · 学生端</p>
        </div>
        <form id="loginForm" class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">用户名</label>
            <input type="text" id="username" class="input-field" placeholder="请输入用户名" required />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">密码</label>
            <input type="password" id="password" class="input-field" placeholder="请输入密码" required />
          </div>
          <button type="submit" class="btn-primary w-full py-3 mt-2">登 录</button>
        </form>
        <div class="mt-6 text-center text-sm text-gray-400">
          <p>默认账号：student / 123456</p>
          <a href="../teacher/index.html" class="text-green-600 hover:underline mt-2 inline-block">切换到教师端 →</a>
        </div>
      </div>
    </div>`;
  }

  // ========== 主页 ==========
  function renderHome() {
    const classes = DB.filter('classes', c => c.id === state.user.classId);
    const records = DB.filter('records', r => r.studentId === state.user.id);
    const vocabCount = DB.filter('vocab_book', v => v.studentId === state.user.id).length;
    const avgScore = records.length ? Math.round(records.reduce((s, r) => s + r.score, 0) / records.length) : 0;

    // 获取当前学生的任务（根据班级）
    const studentClassId = state.user.classId;
    const tasks = DB.get('tasks').filter(t => t.classIds && t.classIds.includes(studentClassId));

    return `
    <div class="min-h-screen bg-gray-50">
      <!-- 顶部导航 -->
      <nav class="bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between sticky top-0 z-50">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
            <i class="fas fa-book-open text-green-600"></i>
          </div>
          <div>
            <h1 class="font-bold text-gray-800">树德国际部雅思练习平台</h1>
            <p class="text-xs text-gray-400">学生端</p>
          </div>
        </div>
        <div class="flex items-center gap-4">
          <div class="text-right">
            <p class="font-semibold text-sm text-gray-800">${state.user.name}</p>
            <p class="text-xs text-gray-400">${classes[0]?.name || ''}</p>
          </div>
          <button onclick="logout()" class="text-gray-400 hover:text-red-500 smooth"><i class="fas fa-sign-out-alt"></i></button>
        </div>
      </nav>

      <div class="max-w-5xl mx-auto px-6 py-8 fade-in">
        <!-- 统计卡片 -->
        <div class="grid grid-cols-3 gap-5 mb-8">
          <div class="card p-5">
            <div class="flex items-center gap-4">
              <div class="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                <i class="fas fa-trophy text-green-600"></i>
              </div>
              <div>
                <p class="text-2xl font-bold text-gray-800">${avgScore}</p>
                <p class="text-sm text-gray-500">平均分数</p>
              </div>
            </div>
          </div>
          <div class="card p-5">
            <div class="flex items-center gap-4">
              <div class="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                <i class="fas fa-book text-blue-600"></i>
              </div>
              <div>
                <p class="text-2xl font-bold text-gray-800">${records.length}</p>
                <p class="text-sm text-gray-500">完成练习</p>
              </div>
            </div>
          </div>
          <div class="card p-5">
            <div class="flex items-center gap-4">
              <div class="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                <i class="fas fa-star text-purple-600"></i>
              </div>
              <div>
                <p class="text-2xl font-bold text-gray-800">${vocabCount}</p>
                <p class="text-sm text-gray-500">生词本</p>
              </div>
            </div>
          </div>
        </div>

        <!-- 任务列表 -->
        ${tasks.length > 0 ? `
        <div class="mb-8">
          <h3 class="font-bold text-gray-800 mb-4">老师布置的任务</h3>
          <div class="space-y-3">
            ${tasks.map(t => {
              const wl = DB.find('wordlists', w => w.id === t.wordlistId);
              const submitCount = DB.filter('records', r => r.taskId === t.id && r.studentId === state.user.id).length;
              const canStart = !t.dueDate || new Date(t.dueDate) >= new Date();
              const canAttempt = !t.attemptLimit || submitCount < t.attemptLimit;
              return `<div class="card p-5 fade-in ${!canStart ? 'opacity-60' : ''}">
                <div class="flex items-center justify-between">
                  <div class="flex-1">
                    <h4 class="font-bold text-gray-800">${t.title}</h4>
                    ${t.description ? `<p class="text-sm text-gray-500 mt-1">${t.description}</p>` : ''}
                    <div class="flex items-center flex-wrap gap-2 mt-2">
                      <span class="badge bg-green-100 text-green-700"><i class="fas fa-book mr-1"></i> ${wl?.name || '未知'}</span>
                      <span class="badge bg-purple-100 text-purple-700"><i class="fas fa-list mr-1"></i> ${t.types ? t.types.map(tp => getTypeName(tp)).join(', ') : getTypeName(t.type)}</span>
                      ${t.dueDate ? `<span class="badge ${canStart ? 'bg-orange-100 text-orange-700' : 'bg-red-100 text-red-700'}"><i class="fas fa-clock mr-1"></i> ${canStart ? '截止：' + t.dueDate : '已截止'}</span>` : ''}
                      ${t.timeLimit ? `<span class="badge bg-red-100 text-red-700"><i class="fas fa-hourglass-half mr-1"></i> 限时${t.timeLimit}分钟</span>` : ''}
                      ${t.attemptLimit ? `<span class="badge bg-yellow-100 text-yellow-700"><i class="fas fa-redo mr-1"></i> 限${t.attemptLimit}次（已${submitCount}次）</span>` : ''}
                    </div>
                  </div>
                  <div class="ml-4">
                    ${canStart && canAttempt ? `
                      <button class="btn-primary text-sm" onclick="startTask('${t.id}')"><i class="fas fa-play mr-1"></i> 开始</button>
                    ` : !canStart ? `
                      <span class="text-red-500 text-sm">已截止</span>
                    ` : `
                      <span class="text-gray-400 text-sm">已完成${t.attemptLimit}次</span>
                    `}
                  </div>
                </div>
              </div>`;
            }).join('')}
          </div>
        </div>` : ''}

        <!-- 功能入口 -->
        <div class="grid grid-cols-2 gap-5 mb-8">
          <div class="card p-6 cursor-pointer hover:border-green-300 border-2 border-transparent smooth" onclick="goWordlist()">
            <div class="flex items-center gap-4">
              <div class="w-14 h-14 bg-green-100 rounded-2xl flex items-center justify-center">
                <i class="fas fa-pencil-alt text-xl text-green-600"></i>
              </div>
              <div>
                <h3 class="font-bold text-gray-800">自由练习</h3>
                <p class="text-sm text-gray-500 mt-1">选择词表进行词汇练习</p>
              </div>
            </div>
          </div>
          <div class="card p-6 cursor-pointer hover:border-green-300 border-2 border-transparent smooth" onclick="goVocabBook()">
            <div class="flex items-center gap-4">
              <div class="w-14 h-14 bg-yellow-100 rounded-2xl flex items-center justify-center">
                <i class="fas fa-star text-xl text-yellow-600"></i>
              </div>
              <div>
                <h3 class="font-bold text-gray-800">我的生词本</h3>
                <p class="text-sm text-gray-500 mt-1">${vocabCount} 个生词待复习</p>
              </div>
            </div>
          </div>
        </div>

        <!-- 最近练习 -->
        <div class="card p-6">
          <h3 class="font-bold text-gray-800 mb-4">最近练习记录</h3>
          ${records.length === 0 ? '<p class="text-gray-400 text-center py-8">暂无练习记录，快去练习吧！</p>' :
            `<div class="space-y-3">
              ${records.slice(-5).reverse().map(r => {
                const wl = DB.find('wordlists', w => w.id === r.wordlistId);
                return `<div class="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                  <div>
                    <p class="font-medium text-gray-800">${wl?.name || '未知词表'}</p>
                    <p class="text-xs text-gray-400">${r.createdAt}</p>
                  </div>
                  <div class="text-right">
                    <span class="font-bold text-lg ${r.score >= 80 ? 'text-green-600' : r.score >= 60 ? 'text-yellow-600' : 'text-red-500'}">${r.score}</span>
                    <span class="text-gray-400">/100</span>
                  </div>
                </div>`;
              }).join('')}
            </div>`
          }
        </div>
      </div>
    </div>`;
  }

  // 开始任务
  window.startTask = (taskId) => {
    try {
      console.log('startTask 被调用，taskId:', taskId);
      const task = DB.find('tasks', t => t.id === taskId);
      if (!task) { alert('任务不存在！'); return; }
      console.log('找到任务:', task);
      state.currentTask = task;
      state.currentWordlist = DB.find('wordlists', w => w.id === task.wordlistId);
      console.log('词表:', state.currentWordlist);
      state.practiceType = task.types && task.types.length > 0 ? (task.types.includes('all') ? 'all' : task.types[0]) : (task.type || 'all');
      state.practiceWords = DB.filter('words', w => w.wordlistId === task.wordlistId);
      console.log('练习词汇数量:', state.practiceWords.length);
      if (!state.practiceWords.length) { alert('该词表暂无词汇，请联系教师导入！'); return; }
      state.currentQuestion = 0;
      state.answers = [];
      state.startTime = Date.now();
      state.linkPairs = [];
      state.linkMatched = [];
      state.linkSelected = null;
      state.dictationIndex = 0;
      state.dictationAnswers = [];
      state.fillBlankText = '';
      state.fillBlankAnswers = [];
      state.fillBlankBlanks = [];
      resetMatchState(); // 重置中英匹配状态
      state.page = 'practice';
      console.log('准备调用 render()，practiceType:', state.practiceType);
      render();
      console.log('render() 完成');
    } catch(e) {
      console.error('startTask 错误:', e);
      alert('启动任务失败：' + e.message);
    }
  };

  // ========== 词表选择页 ==========
  function renderWordlist() {
    const wordlists = DB.get('wordlists');
    return `
    <div class="min-h-screen bg-gray-50">
      <nav class="bg-white border-b border-gray-100 px-6 py-4 flex items-center gap-4 sticky top-0 z-50">
        <button onclick="goHome()" class="text-gray-400 hover:text-gray-600 smooth"><i class="fas fa-arrow-left text-lg"></i></button>
        <h1 class="font-bold text-gray-800">选择词表</h1>
      </nav>
      <div class="max-w-5xl mx-auto px-6 py-8 fade-in">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
          ${wordlists.map(wl => `
            <div class="card p-6 cursor-pointer hover:border-green-300 border-2 border-transparent smooth fade-in" onclick="startPractice('${wl.id}', 'all')">
              <div class="flex items-start justify-between mb-3">
                <h3 class="font-bold text-gray-800 text-lg">${wl.name}</h3>
                <span class="badge bg-green-100 text-green-700">${wl.wordCount} 词</span>
              </div>
              <p class="text-gray-500 text-sm mb-4">${wl.description || '暂无描述'}</p>
              <div class="flex gap-2 flex-wrap">
                <span class="badge bg-blue-100 text-blue-700 cursor-pointer" onclick="event.stopPropagation(); startPractice('${wl.id}', 'match')">中英匹配</span>
                <span class="badge bg-purple-100 text-purple-700 cursor-pointer" onclick="event.stopPropagation(); startPractice('${wl.id}', 'link')">连连看</span>
                <span class="badge bg-orange-100 text-orange-700 cursor-pointer" onclick="event.stopPropagation(); startPractice('${wl.id}', 'dictation')">听音写词</span>
                <span class="badge bg-teal-100 text-teal-700 cursor-pointer" onclick="event.stopPropagation(); startPractice('${wl.id}', 'fillBlank')">段落填空</span>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    </div>`;
  }

  // ========== 练习页 ==========
  function renderPractice() {
    try {
      const words = state.practiceWords;
      if (!words || !words.length) {
        return `<div class="min-h-screen bg-gray-50 flex items-center justify-center">
          <div class="text-center">
            <p class="text-gray-400 text-lg mb-4">该词表暂无词汇</p>
            <button class="btn-primary" onclick="goHome()">返回首页</button>
          </div>
        </div>`;
      }

      switch (state.practiceType) {
        case 'match': return renderMatch();
        case 'link': return renderLink();
        case 'dictation': return renderDictation();
        case 'fillBlank': return renderFillBlank();
        default:
          // 如果是 'all' 或其他值，默认使用中英匹配
          state.practiceType = 'match';
          return renderMatch();
      }
    } catch(e) {
      console.error('renderPractice 错误:', e);
      return `<div class="min-h-screen bg-gray-50 flex items-center justify-center">
        <div class="text-center text-red-500">
          <p class="text-lg mb-4">练习页面渲染错误</p>
          <p class="text-sm mb-4">${e.message}</p>
          <button class="btn-primary" onclick="goHome()">返回首页</button>
        </div>
      </div>`;
    }
  }

  function renderResultTransition() {
    // 显示过渡动画然后跳转结果
    return `
    <div class="min-h-screen bg-gray-50 flex items-center justify-center fade-in">
      <div class="text-center">
        <div class="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <i class="fas fa-check text-3xl text-green-600"></i>
        </div>
        <p class="text-xl font-bold text-gray-800 mb-4">练习完成！</p>
        <button class="btn-primary" onclick="state.page='result'; render()">查看结果</button>
      </div>
    </div>`;
  }

  // --- 中英匹配 ---
  function renderMatch() {
    const words = state.practiceWords;
    const qIdx = state.currentQuestion;
    if (qIdx >= words.length) return renderResultTransition();

    const current = words[qIdx];

    // 初始化或获取当前题目的选项状态
    if (!matchQuestionState[qIdx]) {
      // 生成选项：正确答案 + 3个随机错误答案
      const allChinese = words.map(w => w.chinese);
      const wrongOptions = allChinese.filter(c => c !== current.chinese).sort(() => Math.random() - 0.5).slice(0, 3);
      const options = [current.chinese, ...wrongOptions].sort(() => Math.random() - 0.5);
      matchQuestionState[qIdx] = {
        options: options,
        answered: state.answers[qIdx] !== undefined,
        selected: state.answers[qIdx] || ''
      };
    }

    const qs = matchQuestionState[qIdx];
    const answered = qs.answered;

    return `
    <div class="min-h-screen bg-gray-50">
      <nav class="bg-white border-b border-gray-100 px-6 py-4 sticky top-0 z-50">
        <div class="max-w-3xl mx-auto flex items-center justify-between">
          <button onclick="confirmExit()" class="text-gray-400 hover:text-gray-600 smooth"><i class="fas fa-times text-lg"></i></button>
          <div class="text-center">
            <p class="text-sm text-gray-500">中英匹配</p>
            <div class="flex items-center gap-3 mt-2">
              <div class="progress-bar w-48">
                <div class="progress-fill" style="width: ${((qIdx) / words.length) * 100}%"></div>
              </div>
              <span class="text-sm font-semibold text-gray-600">${qIdx + 1}/${words.length}</span>
            </div>
          </div>
          <div class="w-8"></div>
        </div>
      </nav>
      <div class="max-w-2xl mx-auto px-6 py-12 fade-in">
        <div class="card p-8 text-center">
          <p class="text-gray-500 text-sm mb-2">请选择对应的中文释义</p>
          <h2 class="text-3xl font-bold text-gray-800 mb-1">${current.english}</h2>
          <p class="text-gray-400 text-sm mb-8">${current.phonetic}</p>
          <div class="space-y-3" id="optionsContainer">
            ${qs.options.map((opt, i) => {
              let cls = 'option-btn';
              if (answered) {
                if (opt === current.chinese) cls += ' correct';
                else if (opt === qs.selected) cls += ' wrong';
                else cls += ' disabled';
              }
              return `<button class="${cls}" data-index="${i}" data-opt="${opt}">${opt}${answered ? (opt === current.chinese ? ' <span class="ml-2">✅</span>' : (opt === qs.selected ? ' <span class="ml-2">❌</span>' : '')) : ''}</button>`;
            }).join('')}
          </div>
          <button id="nextMatchBtn" class="btn-primary mt-8 px-8 ${answered ? '' : 'hidden'}" onclick="nextMatchQuestion()">${qIdx + 1 >= words.length ? '查看结果' : '下一题'}</button>
        </div>
      </div>
    </div>`;
  }

  // --- 连连看 ---
  function renderLink() {
    const words = state.practiceWords;
    // 初始化连连看配对（只在首次初始化时随机排序，之后保持不变）
    if (!state.linkPairs.length) {
      const pairs = words.map(w => ({ eng: w.english, chn: w.chinese, id: w.id }));
      state.linkPairs = pairs.sort(() => Math.random() - 0.5);
      state.linkChnOrder = [...pairs].sort(() => Math.random() - 0.5);
      state.linkMatched = [];
      state.linkSelected = null;
    }

    // 使用 data-* 属性避免引号转义问题
    const renderEngCol = () => {
      return state.linkPairs.map(p => {
        const matched = state.linkMatched.includes(p.id);
        const selected = state.linkSelected && state.linkSelected.id === p.id && state.linkSelected.type === 'eng';
        return `<div class="match-card ${matched ? 'matched' : ''} ${selected ? 'selected' : ''}"
          data-type="eng" data-id="${p.id}" onclick="onLinkClick(this)">
          <p class="font-semibold text-gray-800">${escapeHtml(p.eng)}</p>
        </div>`;
      }).join('');
    };

    const renderChnCol = () => {
      return state.linkChnOrder.map(p => {
        const matched = state.linkMatched.includes(p.id);
        const selected = state.linkSelected && state.linkSelected.id === p.id && state.linkSelected.type === 'chn';
        return `<div class="match-card ${matched ? 'matched' : ''} ${selected ? 'selected' : ''}"
          data-type="chn" data-id="${p.id}" onclick="onLinkClick(this)">
          <p class="text-gray-700">${escapeHtml(p.chn)}</p>
        </div>`;
      }).join('');
    };

    return `
    <div class="min-h-screen bg-gray-50">
      <nav class="bg-white border-b border-gray-100 px-6 py-4 sticky top-0 z-50">
        <div class="max-w-4xl mx-auto flex items-center justify-between">
          <button onclick="confirmExit()" class="text-gray-400 hover:text-gray-600 smooth"><i class="fas fa-times text-lg"></i></button>
          <div class="text-center">
            <p class="text-sm text-gray-500">单词连连看</p>
            <p class="text-sm font-semibold text-gray-600 mt-1">已匹配：${state.linkMatched.length}/${state.linkPairs.length}</p>
          </div>
          <div class="w-8"></div>
        </div>
      </nav>
      <div class="max-w-4xl mx-auto px-6 py-8 fade-in">
        <div class="grid grid-cols-2 gap-8">
          <div>
            <h4 class="text-center text-sm font-semibold text-gray-500 mb-4">英文</h4>
            <div class="space-y-3" id="engCol">${renderEngCol()}</div>
          </div>
          <div>
            <h4 class="text-center text-sm font-semibold text-gray-500 mb-4">中文释义</h4>
            <div class="space-y-3" id="chnCol">${renderChnCol()}</div>
          </div>
        </div>
        ${state.linkMatched.length === state.linkPairs.length ? `
          <div class="text-center mt-8">
            <div class="card p-6 inline-block fade-in">
              <i class="fas fa-check-circle text-4xl text-green-500 mb-3"></i>
              <p class="text-xl font-bold text-gray-800 mb-4">恭喜完成连连看！</p>
              <button class="btn-primary" onclick="finishPractice()">查看结果</button>
            </div>
          </div>
        ` : ''}
      </div>
    </div>`;
  }

  // --- 听音写词 ---
  function renderDictation() {
    const words = state.practiceWords;
    const idx = state.dictationIndex;
    if (idx >= words.length) return renderResultTransition();

    const current = words[idx];
    const answered = state.dictationAnswers[idx] !== undefined;

    return `
    <div class="min-h-screen bg-gray-50">
      <nav class="bg-white border-b border-gray-100 px-6 py-4 sticky top-0 z-50">
        <div class="max-w-3xl mx-auto flex items-center justify-between">
          <button onclick="confirmExit()" class="text-gray-400 hover:text-gray-600 smooth"><i class="fas fa-times text-lg"></i></button>
          <div class="text-center">
            <p class="text-sm text-gray-500">听音写词</p>
            <div class="flex items-center gap-3 mt-2">
              <div class="progress-bar w-48">
                <div class="progress-fill" style="width: ${((idx) / words.length) * 100}%"></div>
              </div>
              <span class="text-sm font-semibold text-gray-600">${idx + 1}/${words.length}</span>
            </div>
          </div>
          <div class="w-8"></div>
        </div>
      </nav>
      <div class="max-w-2xl mx-auto px-6 py-12 fade-in">
        <div class="card p-8 text-center">
          <p class="text-gray-500 text-sm mb-6">请听发音，写出对应的英文单词</p>
          <button id="playSound" class="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6 hover:bg-green-200 smooth" onclick="playWordSound('${current.english}')">
            <i class="fas fa-volume-up text-3xl text-green-600"></i>
          </button>
          <p class="text-gray-400 text-sm mb-6">点击喇叭听发音</p>
          <div class="mb-6">
            <input type="text" id="dictationInput" class="input-field text-center text-lg" placeholder="请输入英文单词..."
              ${answered ? 'disabled' : ''} value="${answered ? state.dictationAnswers[idx] : ''}" />
          </div>
          ${answered ? `
            <div class="p-4 rounded-xl ${state.dictationAnswers[idx].toLowerCase() === current.english.toLowerCase() ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'} mb-6">
              <p class="font-semibold">${state.dictationAnswers[idx].toLowerCase() === current.english.toLowerCase() ? '✓ 正确！' : '✗ 错误'}</p>
              <p class="mt-1">正确答案：<strong>${current.english}</strong></p>
              <p class="text-sm mt-1">${current.chinese}</p>
            </div>
          ` : ''}
          ${!answered ? `
            <button class="btn-primary px-8" onclick="submitDictation('${current.english}')">确认</button>
          ` : `
            <button class="btn-primary px-8" onclick="nextDictation()">${idx + 1 >= words.length ? '查看结果' : '下一题'}</button>
          `}
        </div>
      </div>
    </div>`;
  }

  // --- 段落填空 ---
  function renderFillBlank() {
    // 生成填空段落
    if (!state.fillBlankText) {
      const words = state.practiceWords.slice(0, 6);
      let text = 'In academic writing, it is important to ';
      state.fillBlankBlanks = [];
      words.forEach((w, i) => {
        const blankId = `blank_${i}`;
        text += `<span class="inline-block w-32 h-8 border-b-2 border-green-500 mx-1 align-bottom text-center font-semibold text-green-700">${state.fillBlankAnswers[i] || ''}</span>`;
        if (i < words.length - 1) text += ' and to ';
        state.fillBlankBlanks.push({ id: blankId, word: w.english, index: i });
      });
      text += '. This will help you achieve a higher score.';
      state.fillBlankText = text;
    }

    const allAnswered = state.fillBlankAnswers.every(a => a);
    const wordOptions = state.practiceWords.slice(0, 6).map(w => w.english).sort(() => Math.random() - 0.5);

    return `
    <div class="min-h-screen bg-gray-50">
      <nav class="bg-white border-b border-gray-100 px-6 py-4 sticky top-0 z-50">
        <div class="max-w-3xl mx-auto flex items-center justify-between">
          <button onclick="confirmExit()" class="text-gray-400 hover:text-gray-600 smooth"><i class="fas fa-times text-lg"></i></button>
          <p class="text-sm text-gray-500">段落填空</p>
          <div class="w-8"></div>
        </div>
      </nav>
      <div class="max-w-2xl mx-auto px-6 py-12 fade-in">
        <div class="card p-8">
          <p class="text-gray-500 text-sm mb-6">根据段落意思，从下方选择合适的单词填入空白处</p>
          <div class="text-lg leading-relaxed text-gray-800 mb-8 p-4 bg-gray-50 rounded-xl min-h-24">
            ${state.fillBlankText}
          </div>
          <div class="flex flex-wrap gap-3 mb-6">
            ${wordOptions.map(w => {
              const used = state.fillBlankAnswers.includes(w);
              return `<button class="px-4 py-2 rounded-xl border-2 smooth ${used ? 'border-gray-200 bg-gray-100 text-gray-400' : 'border-green-300 bg-green-50 text-green-700 hover:bg-green-100'}"
                ${used ? 'disabled' : ''} onclick="fillBlankSelect('${w}')">${w}</button>`;
            }).join('')}
          </div>
          <button class="btn-outline w-full" onclick="resetFillBlank()">重置答案</button>
          ${allAnswered ? `
            <button class="btn-primary w-full mt-4" onclick="submitFillBlank()">提交答案</button>
          ` : ''}
        </div>
      </div>
    </div>`;
  }

  // ========== 结果页 ==========
  function renderResult() {
    const words = state.practiceWords;
    const answers = state.answers;
    const timeSpent = Math.round((Date.now() - state.startTime) / 1000);
    const correctCount = answers.filter((a, i) => {
      if (state.practiceType === 'match') return a === words[i].chinese;
      if (state.practiceType === 'dictation') return a.toLowerCase() === words[i].english.toLowerCase();
      return false;
    }).length;
    const score = Math.round((correctCount / words.length) * 100);

    // 保存记录（只在首次渲染时保存，避免重复保存）
    const alreadySaved = DB.filter('records', r =>
      r.studentId === state.user.id &&
      r.wordlistId === (state.currentWordlist ? state.currentWordlist.id : '') &&
      r.score === score &&
      (Date.now() - new Date(r.createdAt).getTime() < 60000)
    );
    if (alreadySaved.length === 0) {
      DB.insert('records', {
        id: DB.genId('r'),
        studentId: state.user.id,
        wordlistId: state.currentWordlist ? state.currentWordlist.id : '',
        taskId: state.currentTask ? state.currentTask.id : null,
        score,
        total: 100,
        timeSpent,
        createdAt: new Date().toISOString().split('T')[0]
      });
    }

    return `
    <div class="min-h-screen bg-gray-50">
      <nav class="bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between sticky top-0 z-50">
        <button onclick="goHome()" class="text-gray-400 hover:text-gray-600 smooth"><i class="fas fa-home text-lg"></i></button>
        <h1 class="font-bold text-gray-800">练习结果</h1>
        <div class="w-8"></div>
      </nav>
      <div class="max-w-2xl mx-auto px-6 py-12 fade-in">
        <div class="card p-8 text-center">
          <div class="w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6 ${score >= 80 ? 'bg-green-100' : score >= 60 ? 'bg-yellow-100' : 'bg-red-100'}">
            <i class="fas ${score >= 80 ? 'fa-trophy text-green-600' : score >= 60 ? 'fa-star text-yellow-600' : 'fa-heart text-red-600'} text-4xl"></i>
          </div>
          <h2 class="text-3xl font-bold text-gray-800 mb-2">${score} 分</h2>
          <p class="text-gray-500 mb-1">正确 ${correctCount}/${words.length} 题</p>
          <p class="text-gray-400 text-sm mb-8">用时 ${Math.floor(timeSpent / 60)} 分 ${timeSpent % 60} 秒</p>

          <div class="text-left space-y-3 mb-8">
            ${words.map((w, i) => {
              const isCorrect = state.practiceType === 'match'
                ? answers[i] === w.chinese
                : answers[i]?.toLowerCase() === w.english.toLowerCase();
              return `<div class="flex items-center justify-between p-3 ${isCorrect ? 'bg-green-50' : 'bg-red-50'} rounded-xl">
                <div>
                  <p class="font-semibold text-gray-800">${w.english}</p>
                  <p class="text-sm text-gray-500">${w.chinese}</p>
                </div>
                <div>
                  ${isCorrect
                    ? '<i class="fas fa-check-circle text-green-500 text-xl"></i>'
                    : '<i class="fas fa-times-circle text-red-500 text-xl"></i>'
                  }
                </div>
              </div>`;
            }).join('')}
          </div>

          <div class="flex gap-4">
            <button class="btn-outline flex-1" onclick="goWordlist()">继续练习</button>
            <button class="btn-primary flex-1" onclick="addWrongWords()">加入生词本</button>
          </div>
        </div>
      </div>
    </div>`;
  }

  // ========== 生词本 ==========
  function renderVocabBook() {
    const vocabItems = DB.filter('vocab_book', v => v.studentId === state.user.id);
    const words = vocabItems.map(v => DB.find('words', w => w.id === v.wordId)).filter(Boolean);

    return `
    <div class="min-h-screen bg-gray-50">
      <nav class="bg-white border-b border-gray-100 px-6 py-4 flex items-center gap-4 sticky top-0 z-50">
        <button onclick="goHome()" class="text-gray-400 hover:text-gray-600 smooth"><i class="fas fa-arrow-left text-lg"></i></button>
        <h1 class="font-bold text-gray-800">我的生词本</h1>
      </nav>
      <div class="max-w-3xl mx-auto px-6 py-8 fade-in">
        ${words.length === 0 ? `
          <div class="card p-12 text-center">
            <i class="fas fa-star text-4xl text-gray-300 mb-4"></i>
            <p class="text-gray-500">生词本为空，练习时可以把不认识的单词加入这里哦！</p>
          </div>
        ` : `
          <div class="space-y-3">
            ${words.map(w => `
              <div class="card p-5 flex items-center justify-between fade-in">
                <div class="flex-1">
                  <div class="flex items-center gap-3 mb-1">
                    <h3 class="font-bold text-gray-800 text-lg">${w.english}</h3>
                    <span class="text-gray-400 text-sm">${w.phonetic}</span>
                  </div>
                  <p class="text-gray-600">${w.chinese}</p>
                  ${w.example ? `<p class="text-sm text-gray-400 mt-2 italic">${w.example}</p>` : ''}
                </div>
                <button onclick="removeFromVocabBook('${w.id}')" class="text-red-400 hover:text-red-600 smooth ml-4">
                  <i class="fas fa-trash-alt"></i>
                </button>
              </div>
            `).join('')}
          </div>
        `}
      </div>
    </div>`;
  }

  // ========== 事件绑定 ==========
  function bindEvents() {
    // 登录表单
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
      // 移除旧的事件监听器（防止重复绑定）
      loginForm.replaceWith(loginForm.cloneNode(true));
      const newLoginForm = document.getElementById('loginForm');
      newLoginForm.addEventListener('submit', e => {
        e.preventDefault();
        const username = document.getElementById('username').value.trim();
        const password = document.getElementById('password').value.trim();
        const student = DB.find('students', s => s.username === username && s.password === password);
        if (student) {
          state.user = student;
          state.page = 'home';
          render();
        } else {
          alert('用户名或密码错误！');
        }
      });
    }

    // 中英匹配选项按钮事件
    if (state.page === 'practice' && state.practiceType === 'match') {
      const optionBtns = document.querySelectorAll('.option-btn');
      optionBtns.forEach(btn => {
        btn.addEventListener('click', function() {
          const opt = this.dataset.opt;
          if (opt) {
            submitMatchAnswer(opt);
          }
        });
      });
    }
  }

  // ========== 工具函数 ==========
  function getTypeName(type) {
    const names = { all: '综合', match: '中英匹配', link: '连连看', dictation: '听音写词', fillBlank: '段落填空' };
    return names[type] || type;
  }

  // ========== 全局函数 ==========
  window.goHome = () => { state.page = 'home'; render(); };
  window.logout = () => { state.user = null; state.page = 'login'; render(); };
  window.goWordlist = () => { state.page = 'wordlist'; state.practiceType = 'all'; render(); };
  window.goVocabBook = () => { state.page = 'vocabBook'; render(); };

  window.startPractice = (wordlistId, type) => {
    const wl = DB.find('wordlists', w => w.id === wordlistId);
    const words = DB.filter('words', w => w.wordlistId === wordlistId);
    if (!words.length) { alert('该词表暂无词汇，请联系教师导入！'); return; }
    state.currentWordlist = wl;
    state.practiceWords = words.sort(() => Math.random() - 0.5);
    state.practiceType = type;
    state.currentQuestion = 0;
    state.answers = [];
    state.startTime = Date.now();
    state.linkPairs = [];
    state.linkMatched = [];
    state.linkSelected = null;
    state.dictationIndex = 0;
    state.dictationAnswers = [];
    state.fillBlankText = '';
    state.fillBlankAnswers = [];
    state.fillBlankBlanks = [];
    resetMatchState(); // 重置中英匹配状态
    state.page = 'practice';
    render();
  };

  // 中英匹配 - 存储每道题的选项顺序，避免重新渲染时变动
  // 格式：{ questionIndex: { options: [...], answered: false, selected: '' } }
  let matchQuestionState = {};

  window.submitMatchAnswer = (answer) => {
    if (state.answers[state.currentQuestion] !== undefined) return;
    state.answers[state.currentQuestion] = answer;
    // 标记当前题目已回答
    if (matchQuestionState[state.currentQuestion]) {
      matchQuestionState[state.currentQuestion].answered = true;
      matchQuestionState[state.currentQuestion].selected = answer;
    }
    // 重新渲染当前页面以显示结果
    render();
  };
  window.nextMatchQuestion = () => {
    try {
      state.currentQuestion++;
      if (state.currentQuestion >= state.practiceWords.length) {
        state.page = 'result';
      }
      render();
    } catch(e) {
      console.error('nextMatchQuestion 错误:', e);
      alert('发生错误：' + e.message);
    }
  };

  // 重置中英匹配状态（开始新练习时调用）
  function resetMatchState() {
    matchQuestionState = {};
  }

  // 连连看 - 使用 data 属性点击
  window.onLinkClick = (el) => {
    const type = el.dataset.type;
    const id = el.dataset.id;
    if (!state.linkSelected) {
      state.linkSelected = { type, id };
      render();
      return;
    }
    if (state.linkSelected.id === id && state.linkSelected.type === type) {
      state.linkSelected = null;
      render();
      return;
    }
    if (state.linkSelected.id === id && state.linkSelected.type !== type) {
      state.linkMatched.push(id);
      state.linkSelected = null;
      render();
      return;
    }
    state.linkSelected = { type, id };
    render();
  };

  // 兼容旧代码
  window.selectLink = (type, id) => {
    if (!state.linkSelected) {
      state.linkSelected = { type, id };
    } else if (state.linkSelected.id === id && state.linkSelected.type !== type) {
      state.linkMatched.push(id);
      state.linkSelected = null;
    } else {
      state.linkSelected = { type, id };
    }
    render();
  };

  // 听音写词
  window.playWordSound = (word) => {
    // 使用 Web Speech API
    if ('speechSynthesis' in window) {
      const utter = new SpeechSynthesisUtterance(word);
      utter.lang = 'en-US';
      utter.rate = 0.8;
      speechSynthesis.speak(utter);
    } else {
      // 备用：使用发音 API
      const audio = new Audio(`https://dict.youdao.com/dictvoice?audio=${encodeURIComponent(word)}&type=1`);
      audio.play().catch(() => alert('无法播放发音，请检查网络连接'));
    }
  };
  window.submitDictation = (correctWord) => {
    const input = document.getElementById('dictationInput');
    if (!input || !input.value.trim()) { input.classList.add('shake'); setTimeout(() => input.classList.remove('shake'), 500); return; }
    state.dictationAnswers[state.dictationIndex] = input.value.trim();
    render();
  };
  window.nextDictation = () => {
    state.dictationIndex++;
    render();
  };

  // 段落填空
  window.fillBlankSelect = (word) => {
    const blankIdx = state.fillBlankAnswers.findIndex(a => !a);
    if (blankIdx === -1) return;
    state.fillBlankAnswers[blankIdx] = word;
    // 更新文本显示
    render();
  };
  window.resetFillBlank = () => {
    state.fillBlankAnswers = [];
    state.fillBlankText = '';
    render();
  };
  window.submitFillBlank = () => {
    state.answers = [...state.fillBlankAnswers];
    state.page = 'result';
    render();
  };

  // 结果
  window.addWrongWords = () => {
    const words = state.practiceWords;
    const answers = state.answers;
    words.forEach((w, i) => {
      const isCorrect = state.practiceType === 'match'
        ? answers[i] === w.chinese
        : answers[i]?.toLowerCase() === w.english.toLowerCase();
      if (!isCorrect) {
        const exists = DB.find('vocab_book', v => v.studentId === state.user.id && v.wordId === w.id);
        if (!exists) {
          DB.insert('vocab_book', { id: DB.genId('vb'), studentId: state.user.id, wordId: w.id, addedAt: new Date().toISOString() });
        }
      }
    });
    alert('错误单词已加入生词本！');
    state.page = 'home';
    render();
  };

  window.removeFromVocabBook = (wordId) => {
    DB.remove('vocab_book', v => v.studentId === state.user.id && v.wordId === wordId);
    render();
  };

  window.confirmExit = () => {
    if (confirm('确定要退出练习吗？当前进度将不会保存。')) {
      state.page = 'home';
      render();
    }
  };

  window.finishPractice = () => {
    state.page = 'result';
    render();
  };

  // ========== 初始化 ==========
  // 确保词汇数据已加载
  DB.ensureWordsLoaded(function(words) {
    console.log('[学生端] 词汇数据就绪，共 ' + words.length + ' 个词汇');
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
