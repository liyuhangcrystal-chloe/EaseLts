// 数据存储层 - 使用 localStorage 模拟数据库
const DB = {
  init() {
    var initialized = localStorage.getItem('vocab_initialized');
    // 只初始化一次，之后不再重置任何数据
    if (!initialized) {
      // 词表
      this.set('wordlists', [
        {"id":"wl1","name":"高考词汇 Word List 01","wordCount":100},
        {"id":"wl2","name":"高考词汇 Word List 02","wordCount":100},
        {"id":"wl3","name":"高考词汇 Word List 03","wordCount":100},
        {"id":"wl4","name":"高考词汇 Word List 04","wordCount":100},
        {"id":"wl5","name":"高考词汇 Word List 05","wordCount":100},
        {"id":"wl6","name":"高考词汇 Word List 06","wordCount":100},
        {"id":"wl7","name":"高考词汇 Word List 07","wordCount":100},
        {"id":"wl8","name":"高考词汇 Word List 08","wordCount":100},
        {"id":"wl9","name":"高考词汇 Word List 09","wordCount":100},
        {"id":"wl10","name":"高考词汇 Word List 10","wordCount":100},
        {"id":"wl11","name":"高考词汇 Word List 11","wordCount":100},
        {"id":"wl12","name":"高考词汇 Word List 12","wordCount":100},
        {"id":"wl13","name":"高考词汇 Word List 13","wordCount":100},
        {"id":"wl14","name":"高考词汇 Word List 14","wordCount":100},
        {"id":"wl15","name":"高考词汇 Word List 15","wordCount":100},
        {"id":"wl16","name":"高考词汇 Word List 16","wordCount":100},
        {"id":"wl17","name":"高考词汇 Word List 17","wordCount":100},
        {"id":"wl18","name":"高考词汇 Word List 18","wordCount":100},
        {"id":"wl19","name":"高考词汇 Word List 19","wordCount":100},
        {"id":"wl20","name":"高考词汇 Word List 20","wordCount":100},
        {"id":"wl21","name":"高考词汇 Word List 21","wordCount":100},
        {"id":"wl22","name":"高考词汇 Word List 22","wordCount":100},
        {"id":"wl23","name":"高考词汇 Word List 23","wordCount":100},
        {"id":"wl24","name":"高考词汇 Word List 24","wordCount":100},
        {"id":"wl25","name":"高考词汇 Word List 25","wordCount":100},
        {"id":"wl26","name":"高考词汇 Word List 26","wordCount":100},
        {"id":"wl27","name":"高考词汇 Word List 27","wordCount":100},
        {"id":"wl28","name":"高考词汇 Word List 28","wordCount":100},
        {"id":"wl29","name":"高考词汇 Word List 29","wordCount":100},
        {"id":"wl30","name":"高考词汇 Word List 30","wordCount":100},
        {"id":"wl31","name":"高考词汇 Word List 31","wordCount":99},
        {"id":"wl32","name":"高考词汇 Word List 32","wordCount":99},
        {"id":"wl33","name":"高考词汇 Word List 33","wordCount":100},
        {"id":"wl34","name":"高考词汇 Word List 34","wordCount":100},
        {"id":"wl35","name":"高考词汇 Word List 35","wordCount":100},
        {"id":"wl36","name":"高考词汇 Word List 36","wordCount":100},
        {"id":"wl37","name":"高考词汇 Word List 37","wordCount":100},
        {"id":"wl38","name":"高考词汇 Word List 38","wordCount":100},
        {"id":"wl39","name":"高考词汇 Word List 39","wordCount":100},
        {"id":"wl40","name":"高考词汇 Word List 40","wordCount":31}
      ]);
      // 默认账号
      this.set('teachers', [
        { id: 't1', username: 'teacher', password: '123456', name: '张老师', email: 'teacher@shude.edu.cn' }
      ]);
      this.set('students', [
        { id: 's1', username: 'student', password: '123456', name: '李明', classId: 'c1' },
        { id: 's2', username: 'student2', password: '123456', name: '王芳', classId: 'c1' }
      ]);
      this.set('classes', [
        { id: 'c1', name: '雅思A班', teacherId: 't1' },
        { id: 'c2', name: '雅思B班', teacherId: 't1' }
      ]);
      this.set('tasks', []);
      this.set('records', []);
      this.set('vocab_book', []);
      localStorage.setItem('vocab_initialized', 'true');
    }
  },

  // 异步加载词汇数据（通过 HTTP 服务器使用时）
  ensureWordsLoaded(callback) {
    var words = this.get('words');
    if (words && words.length > 0) {
      callback(words);
      return;
    }
    // 尝试从 words.json 加载
    var self = this;
    fetch('../shared/words.json')
      .then(function(res) { return res.json(); })
      .then(function(data) {
        var wordArr = data.words || data || [];
        self.set('words', wordArr);
        console.log('[DB] 从 words.json 加载了 ' + wordArr.length + ' 个词汇');
        callback(wordArr);
      })
      .catch(function(err) {
        console.warn('[DB] 无法加载 words.json:', err);
        callback([]);
      });
  },

  get(key) {
    try { return JSON.parse(localStorage.getItem('vocab_' + key)) || []; }
    catch(e) { return []; }
  },

  set(key, value) {
    localStorage.setItem('vocab_' + key, JSON.stringify(value));
  },

  genId(prefix) {
    return prefix + '_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6);
  },

  insert(table, item) {
    var data = this.get(table);
    data.push(item);
    this.set(table, data);
    return item;
  },

  find(table, fn) {
    return this.get(table).find(fn);
  },

  filter(table, fn) {
    return this.get(table).filter(fn);
  },

  update(table, fn, updates) {
    var data = this.get(table);
    var idx = -1;
    for (var i = 0; i < data.length; i++) {
      if (fn(data[i])) { idx = i; break; }
    }
    if (idx !== -1) {
      for (var key in updates) {
        if (updates.hasOwnProperty(key)) {
          data[idx][key] = updates[key];
        }
      }
      this.set(table, data);
      return data[idx];
    }
    return null;
  },

  remove(table, fn) {
    var data = this.get(table).filter(function(item) { return !fn(item); });
    this.set(table, data);
  }
};

DB.init();
