(() => {
  'use strict';

  const books = [
    { id: '101', title: '달나라 여행', qty: 3 },
    { id: '102', title: '바다 탐험', qty: 0 },
    { id: '103', title: '숲속 지도', qty: 0 }
  ];
  const tableName = 'yta_g##_libstock';
  const studentNumberKey = 'bc414-open-sql-no';
  const newBooks = [
    { id: '104', title: '구름 일기', qty: 4 },
    { id: '105', title: '별의 지도', qty: 6 }
  ];
  const changedBooks = [
    { ...books[0], qty: 8 },
    { ...books[1], qty: 5 }
  ];
  const emptyStock = book => book.qty === 0;

  const examples = {
    SELECT: {
      label: '조회',
      cases: [
        {
          label: '한 줄', title: '책 한 권 찾아서 wa에 담기',
          guide: '책 번호가 101인 줄을 찾아요. 별표(*)는 그 줄의 모든 칸을 뜻해요.',
          request: '조건 · 책 번호가 101',
          sql: `SELECT SINGLE * FROM ${tableName}\n  INTO wa\n  WHERE book_id = '101'.`,
          destination: 'wa', matches: book => book.id === '101'
        },
        {
          label: '여러 줄', title: '재고가 0인 책을 itab에 담기',
          guide: 'WHERE로 필요한 줄을 고르고, INTO TABLE로 찾은 줄을 모아요.',
          request: '조건 · 재고가 0',
          sql: `SELECT * FROM ${tableName}\n  INTO TABLE itab\n  WHERE qty = 0.`,
          destination: 'itab', matches: emptyStock
        }
      ]
    },
    INSERT: {
      label: '추가',
      cases: [
        {
          label: '한 줄 · VALUES', title: '새 책 한 권 넣기',
          guide: 'VALUES 뒤에 wa를 적어요. wa에 담긴 책이 새 줄로 들어가요.',
          rows: newBooks.slice(0, 1), sql: `INSERT INTO ${tableName} VALUES wa.`
        },
        {
          label: '한 줄 · FROM', title: 'FROM으로 새 책 한 권 넣기',
          guide: '표 이름 뒤에 FROM wa를 적어도 같은 책 한 권이 들어가요.',
          rows: newBooks.slice(0, 1), sql: `INSERT ${tableName} FROM wa.`
        },
        {
          label: '여러 줄', title: '새 책 두 권을 한꺼번에 넣기',
          guide: 'APPEND로 wa 한 줄을 itab에 담아요. FROM TABLE은 itab에 든 줄들을 한 번에 보내요.',
          rows: newBooks, batch: true
        }
      ]
    },
    UPDATE: {
      label: '수정',
      cases: [
        {
          label: '한 줄', title: '101번 책의 줄을 덮어쓰기',
          guide: 'wa의 책 번호로 기존 줄을 찾아요. 이 예제에서는 원래 제목을 다시 넣고 재고만 다른 값을 줬어요.',
          rows: changedBooks.slice(0, 1)
        },
        {
          label: '여러 줄', title: '101번과 102번 책의 줄을 덮어쓰기',
          guide: 'itab에 바꿀 내용을 두 줄 담아요. DB는 책 번호가 같은 줄을 각각 덮어써요.',
          rows: changedBooks, batch: true
        },
        {
          label: '조건 · WHERE', title: '재고가 0인 줄의 재고 칸만 고치기',
          guide: 'WHERE로 줄을 고르고, SET에 적힌 재고 칸만 2로 바꿔요. 책 번호나 제목을 다시 넣을 필요가 없어요.',
          request: '조건 · 재고가 0이면 재고를 2로',
          sql: `UPDATE ${tableName}\n  SET qty = 2\n  WHERE qty = 0.`,
          matches: emptyStock, newQuantity: 2
        }
      ]
    },
    MODIFY: {
      label: '추가 또는 수정',
      cases: [
        {
          label: '한 줄 · 키 있음', title: '있는 번호로 보내서 고치기',
          guide: '101번은 DB에 있어요. 그래서 MODIFY가 101번 줄을 wa의 내용으로 덮어써요.',
          rows: changedBooks.slice(0, 1)
        },
        {
          label: '한 줄 · 키 없음', title: '없는 번호로 보내서 새로 넣기',
          guide: '104번은 DB에 없어요. 그래서 MODIFY가 wa를 새 줄로 넣어요.',
          rows: newBooks.slice(0, 1)
        },
        {
          label: '여러 줄', title: '한 줄은 고치고, 한 줄은 넣기',
          guide: 'itab의 101번은 이미 있고 104번은 아직 없어요. 같은 MODIFY 문장이 두 줄을 각각 처리해요.',
          rows: [changedBooks[0], newBooks[0]], batch: true
        }
      ]
    },
    DELETE: {
      label: '삭제',
      cases: [
        {
          label: '한 줄', title: '101번 책의 줄 지우기',
          guide: 'wa에 책 번호만 적어도 돼요. DB에서 그 번호의 줄 전체가 지워져요.',
          rows: [{ id: '101' }]
        },
        {
          label: '여러 줄', title: '101번과 102번 책의 줄 지우기',
          guide: 'itab에 지울 책 번호를 담아요. DB에서 번호가 맞는 줄이 빠져요.',
          rows: [{ id: '101' }, { id: '102' }], batch: true
        },
        {
          label: '조건 · WHERE', title: '재고가 0인 책의 줄 모두 지우기',
          guide: '책 번호를 하나씩 적을 필요가 없어요. 재고가 0인 줄을 찾아 줄 전체를 지워요.',
          request: '조건 · 재고가 0',
          sql: `DELETE FROM ${tableName}\n  WHERE qty = 0.`,
          matches: emptyStock
        }
      ]
    }
  };

  const $ = id => document.getElementById(id);
  let operation = 'SELECT';
  let activeCase = 0;
  let studentNumber = '';
  try {
    const saved = localStorage.getItem(studentNumberKey) ?? localStorage.getItem('abap-no') ?? '';
    if (/^\d{1,2}$/.test(saved)) studentNumber = saved.padStart(2, '0');
  } catch {
    // Keep the template visible if browser storage is unavailable.
  }

  function element(tag, content = '', className = '') {
    const node = document.createElement(tag);
    node.textContent = content;
    if (className) node.className = className;
    return node;
  }

  function choice(label, value, active, hint) {
    const button = element('button', label);
    button.type = 'button';
    button.dataset.value = value;
    button.setAttribute('aria-pressed', String(active));
    if (hint) button.append(element('span', hint));
    return button;
  }

  function syncSelection(group, value) {
    for (const button of group.children) {
      button.setAttribute('aria-pressed', String(button.dataset.value === String(value)));
    }
  }

  function buildTable(rows, marks = new Map(), caption = '') {
    const table = element('table', '', 'book-table');
    if (caption) table.append(element('caption', caption));
    const head = table.createTHead().insertRow();
    const keyOnly = rows.length > 0 && rows[0].title === undefined;
    for (const label of keyOnly ? ['책 번호'] : ['책 번호', '제목', '재고']) {
      const th = element('th', label);
      th.scope = 'col';
      head.append(th);
    }
    const body = table.createTBody();
    for (const book of rows) {
      const row = body.insertRow();
      const mark = marks.get(book.id);
      if (mark) row.className = mark;
      const key = element('th', book.id);
      key.scope = 'row';
      row.append(key);
      if (!keyOnly) {
        row.insertCell().textContent = book.title;
        row.insertCell().textContent = book.qty;
      }
    }
    return table;
  }

  function sourceFor(example) {
    const sql = example.sql ?? `${operation} ${tableName} FROM ${example.batch ? 'TABLE itab' : 'wa'}.`;
    if (!example.rows) return sql;

    const prepare = example.rows.map(book => {
      const lines = ['CLEAR wa.', `wa-book_id = '${book.id}'.`];
      if (book.title !== undefined) lines.push(`wa-title   = '${book.title}'.`, `wa-qty     = ${book.qty}.`);
      if (example.batch) lines.push('APPEND wa TO itab.');
      return lines.join('\n');
    });
    if (example.batch) prepare.unshift('REFRESH itab.');
    return [...prepare, sql].join('\n\n');
  }

  function showSource(source) {
    const code = $('example-code');
    source = source.replaceAll('##', studentNumber || '##');
    code.replaceChildren();
    const tokens = /('[^']*')|\b(SELECT|SINGLE|FROM|INTO|TABLE|WHERE|INSERT|VALUES|UPDATE|SET|MODIFY|DELETE|CLEAR|REFRESH|APPEND|TO)\b|\b(\d+)\b/g;
    let position = 0;
    for (const match of source.matchAll(tokens)) {
      code.append(source.slice(position, match.index));
      const style = match[1] ? 'string' : match[2] ? 'keyword' : 'number';
      code.append(element('span', match[0], style));
      position = match.index + match[0].length;
    }
    code.append(source.slice(position));
  }

  function showExample() {
    const example = examples[operation].cases[activeCase];
    $('example-title').textContent = example.title;
    $('example-guide').textContent = example.guide;
    $('request').textContent = example.request ?? `보낼 데이터 · ${example.batch ? 'itab' : 'wa'}`;
    $('input').replaceChildren(...(example.rows ? [buildTable(example.rows)] : []));
    showSource(sourceFor(example));
    $('before').replaceChildren(buildTable(books));
    $('result-label').textContent = operation === 'SELECT' ? `읽은 결과 · ${example.destination}` : '실행 후 DB';
    $('result').replaceChildren(element('p', '실행하면 여기에 결과가 나와요.', 'waiting'));
    $('status').textContent = '';
    $('reset').disabled = true;
  }

  function showResult() {
    const example = examples[operation].cases[activeCase];
    const input = new Map((example.rows ?? []).map(book => [book.id, book]));
    const matches = example.matches ?? (book => input.has(book.id));
    const selected = books.filter(matches);
    const beforeMarks = new Map();
    const resultMarks = new Map();
    const messages = [];
    let result = books;

    if (operation === 'SELECT') {
      result = selected;
      for (const book of result) {
        beforeMarks.set(book.id, 'read');
        resultMarks.set(book.id, 'read');
      }
      messages.push(`${result.length}줄을 ${example.destination}에 담았어요. DB에는 원래 ${books.length}줄이 그대로 있어요.`);
    } else if (operation === 'DELETE') {
      result = books.filter(book => !matches(book));
      for (const book of selected) beforeMarks.set(book.id, 'removed');
      messages.push(`${selected.map(book => `${book.id}번`).join(', ')}의 줄 전체를 지웠어요.`);
    } else {
      if (operation !== 'INSERT') {
        result = books.map(book => {
          if (!matches(book)) return book;
          beforeMarks.set(book.id, 'changed');
          resultMarks.set(book.id, 'changed');
          return example.matches ? { ...book, qty: example.newQuantity } : input.get(book.id);
        });
        if (selected.length) messages.push(`${selected.map(book => `${book.id}번`).join(', ')}을 고쳤어요.`);
      }
      if (operation !== 'UPDATE') {
        const added = example.rows.filter(book => !books.some(existing => existing.id === book.id));
        result = [...result, ...added];
        for (const book of added) resultMarks.set(book.id, 'added');
        if (added.length) messages.push(`${added.map(book => `${book.id}번`).join(', ')}을 넣었어요.`);
      }
    }

    $('before').replaceChildren(buildTable(books, beforeMarks));
    $('result').replaceChildren(buildTable(result, resultMarks));
    if (operation === 'DELETE') $('result').append(element('p', `남은 줄 ${result.length}개`, 'table-note'));
    $('status').textContent = messages.join(' ');
    $('reset').disabled = false;
  }

  function showVariants() {
    const buttons = examples[operation].cases.map((example, index) => choice(example.label, index, index === activeCase));
    $('variants').replaceChildren(...buttons);
  }

  function showStudentNumber() {
    $('student-number').value = studentNumber;
    for (const placeholder of document.querySelectorAll('[data-student-number]')) {
      placeholder.textContent = studentNumber || '##';
    }
  }

  $('student-form').addEventListener('submit', event => {
    event.preventDefault();
    studentNumber = $('student-number').value.padStart(2, '0');
    try {
      localStorage.setItem(studentNumberKey, studentNumber);
    } catch {
      // The number still applies while this page is open.
    }
    showStudentNumber();
    showSource(sourceFor(examples[operation].cases[activeCase]));
    $('student-number-status').textContent = `그림과 예제 코드에 ${studentNumber}번을 적용했어요.`;
  });
  $('operations').append(...Object.entries(examples).map(([name, group]) => choice(name, name, name === operation, group.label)));
  $('operations').addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button || button.dataset.value === operation) return;
    operation = button.dataset.value;
    activeCase = 0;
    syncSelection($('operations'), operation);
    showVariants();
    showExample();
  });
  $('variants').addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button || Number(button.dataset.value) === activeCase) return;
    activeCase = Number(button.dataset.value);
    syncSelection($('variants'), activeCase);
    showExample();
  });
  $('run').addEventListener('click', showResult);
  $('reset').addEventListener('click', () => {
    showExample();
    $('run').focus();
    $('status').textContent = '실행 전 상태로 돌렸어요.';
  });
  $('copy').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText($('example-code').textContent);
      $('status').textContent = studentNumber ? '코드를 복사했어요.' : '코드를 복사했어요. ## 자리에 내 학생 번호를 넣어 주세요.';
    } catch {
      const range = document.createRange();
      range.selectNodeContents($('example-code'));
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      $('status').textContent = studentNumber
        ? '코드를 선택했어요. 복사 단축키를 눌러 주세요.'
        : '코드를 선택했어요. 복사한 코드의 ## 자리에 내 학생 번호를 넣어 주세요.';
    }
  });

  showVariants();
  showExample();
  showStudentNumber();
  $('workbench').hidden = false;
})();
