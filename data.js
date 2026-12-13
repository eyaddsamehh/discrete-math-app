/* Data: stats store, lecture video links, mathematicians, English–Arabic glossary */
(() => {
  // ---------- stats store ----------
  const KEY = 'dm-stats-v1';
  let S = {};
  try { S = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { S = {}; }
  S.sec = S.sec || {}; S.days = S.days || []; S.exams = S.exams || []; S.cards = S.cards || {}; S.set = Object.assign({ theme: 'auto', ar: true }, S.set || {}); S.gen = S.gen || {};
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const today = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const mark = () => { const t = today(); if (!S.days.includes(t)) { S.days.push(t); S.days = S.days.slice(-400); } D.saveS(); };
  const track = (id, right) => { const r = S.sec[id] || (S.sec[id] = { a: 0, c: 0 }); r.a++; if (right) r.c++; mark(); };
  const streak = () => {
    const set = new Set(S.days); let n = 0; const d = new Date();
    if (!set.has(today(d))) d.setDate(d.getDate() - 1);
    while (set.has(today(d))) { n++; d.setDate(d.getDate() - 1); }
    return n;
  };
  Object.assign(D, { S, saveS: save, today, mark, track, streak });

  // ---------- lecture videos ----------
  // Dr. Siniora's playlist "Discrete Mathematics (Entire Course)", 65 videos, listed 2026-12-13.
  // section id -> [[position in playlist, video id, title], ...]. Empty = no video in the playlist for that section.
  D.CHANNEL = 'https://www.youtube.com/@daoudsiniora';
  D.PLAYLIST_ID = 'PL0PQpivS69XPUucHCxMSKitgwZcwgh1ey';
  D.PLAYLIST = 'https://www.youtube.com/playlist?list=' + D.PLAYLIST_ID;
  D.VIDEOS = {
    '1-1': [[1, 'LlZDSv3SG7M', "Propositional Logic"], [2, '4H7y1d_TMqQ', "Compound Propositions"], [3, 'IOSrXgXX4s0', "Truth Tables of Propositions"]],
    '1-2': [],
    '1-3': [[4, 'bvUMolTg1x4', "Tautologies"], [5, '9SUX7JdV05E', "Logical Equivalence"]],
    '1-4': [[6, '19L-grIx9l4', "Predicate Logic"], [7, 'ss_4PwMmQ5U', "Universal and Existential Quantification"]],
    '1-5': [[8, 'Zx8zfpjSYhQ', "Nested Quantifiers"]],
    '2-1': [[9, 'TOyfVQtxr00', "Rules of Inference"], [10, 'VN4jfppqJSI', "Formal Proofs"], [11, 'L4qIVWjVFA4', "Formal Proofs with Quantifiers"]],
    '2-2': [[12, '8840pS0GUAo', "Introduction to Proofs"]],
    '2-3': [[13, 'mCB8c-CVjHg', "Direct Proofs"], [14, 'ShabSYEAE40', "Proof by Contraposition"], [15, 'gEFQ5O19kUI', "Proof by Contradiction"], [16, 'VycjmRb1Bog', "Proof of Equivalences"], [17, '5WgLU1ujMiU', "Counterexamples"]],
    '3-1': [[18, 'wzvBOiHqmYU', "Sequences"], [19, 'EuJv1y1mnUs', "Summations [Part i]"], [20, 'AfT81kaEykM', "Summations [Part ii]"]],
    '3-2': [[21, 'NBFA0m_5Fco', "Mathematical Induction"], [22, '6FnxFEiakK8', "Mathematical Induction [Exercises]"]],
    '3-3': [[23, 'F1z8edcldhM', "Strong Induction"]],
    '4-1': [[24, 'IlKCi_7qWio', "Sets"], [25, 'P1ewXFKlagE', "Subsets"]],
    '4-2': [[26, 'Q4GGl8MN2Rc', "Powersets"], [27, 'LmYfuuBFQVQ', "Cartesian Products"], [28, 'ea3pn7NXPXE', "Unions and Intersections"], [29, 'dCoeiZZaJjo', "Infinite Unions and Intersections"]],
    '4-3': [[30, 'C0syhgG9CEQ', "Functions"], [31, 'xmamN3g75Xg', "Injective Functions"], [32, 'ZtINlG9kZXY', "Surjective Functions"], [33, 'XmUfKsVB6w4', "Inverse Function"], [34, 'N1M9m0DRYzY', "Function Composition"], [35, 'lCRGZ6nSFqA', "Famous Functions"]],
    '4-4': [[36, 'zfhiGWyeOAo', "Countable Sets"], [37, '5srBZsX_Yw0', "Examples of Countable Sets"], [38, 'FRPn4KQ5rZM', "Rationals are countable"], [39, 'hN8njjrHZog', "Reals are uncountable"]],
    '4-5': [],
    '5-1': [[40, 'zidzIJOrQkA', "Divisibility"], [41, '4VBpc4FxpV8', "Division Algorithm"]],
    '5-2': [[42, 'EmNZfc1xiSk', "Congruences"], [43, 'tzJHKViK3rI', "Modular Arithmetic"]],
    '5-3': [[44, 'TPAqQDo7ysw', "Prime Numbers"], [45, 'NbJMB7cYwI8', "Infinitely many primes!"]],
    '5-4': [[46, 'tfhXY2gLwqI', "Greatest Common Divisor"], [47, 'Q0dxXkuXbng', "Euclidean Algorithm"], [48, 'zt9KET4b_Hg', "Bezout's Theorem"], [49, 'wHstolBnyNY', "Bezout's Theorem [Example]"]],
    '5-5': [[50, 'dC1ySoXohT0', "Fundamental Theorem of Arithmetic"]],
    '6-1': [[51, '0tVI-H2s6Vc', "Product Rule"], [52, 'X23traGxJ18', "Sum Rule"], [53, 'Hu_jD_Sk7ZE', "Inclusion Exclusion Principle"], [54, 'ZrhYPNyK4wU', "Pigeonhole Principle"]],
    '6-2': [[55, '4d1ZXdoV4wY', "Permutations"], [56, 'EFNAW_ijrG8', "Combinations"]],
    '7-1': [[57, 'sKspZJcUcNM', "Relations"], [58, '4x3_JTan1Nk', "Types of Relations"]],
    '7-2': [[59, 'G2Zn8i2fAWY', "Equivalence Relations"]],
    '7-3': [],
    '8-1': [],
    '9-1': [[60, 'j6LKhIVptNI', "Matrices"], [61, 'SJfsgtIur_I', "Matrix Multiplication"], [62, 'YIsiwFojoV0', "Matrix Transpose"]],
    '9-2': [[63, 'wnk2N8dqpcY', "Boolean Matrices"]],
    '9-3': [[64, 'ynlFT-LVEQo', "Relations and Matrices"], [65, 'VLGaVtHMKe0', "New Relations"]]
  };
  D.videoUrl = (v) => `https://www.youtube.com/watch?v=${v[1]}&list=${D.PLAYLIST_ID}&index=${v[0]}`;

  // ---------- mathematicians ----------
  D.PEOPLE = [
    { k: 'aristotle', n: 'Aristotle', y: '384–322 BC', c: '#7a4b1e', one: 'Wrote the first systematic study of valid reasoning.', secs: ['1-1', '2-1'],
      bio: ['Aristotle studied which forms of argument are valid no matter what they are about. His syllogisms, such as "all men are mortal, Socrates is a man, so Socrates is mortal", were the core of logic for about two thousand years.', 'The rules of inference in Chapter 2, like modus ponens, continue the same idea: an argument is valid because of its form, not its content.'] },
    { k: 'euclid', n: 'Euclid', y: 'c. 300 BC', c: '#2b6b5f', one: 'Proved there are infinitely many primes, and gave the gcd algorithm.', secs: ['2-3', '5-3', '5-4'],
      bio: ['Euclid of Alexandria wrote the Elements, a 13-book textbook that built geometry and number theory from definitions and axioms, one proved statement at a time. It set the pattern for every mathematical proof since.', 'Two of his results are in this course: there are infinitely many primes (a classic proof by contradiction), and the Euclidean algorithm for the greatest common divisor.'] },
    { k: 'fermat', n: 'Pierre de Fermat', y: '1601–1665', c: '#5a2d82', one: 'Lawyer and amateur, a founder of modern number theory.', secs: ['2-3', '5-1', '5-3'],
      bio: ['Fermat was a lawyer in Toulouse who did mathematics in his spare time and mostly shared it in letters. He developed the method of infinite descent, a cousin of induction.', 'In the margin of his copy of Diophantus he wrote that xⁿ + yⁿ = zⁿ has no positive whole-number solutions for n > 2, and that the margin was too small for his proof. This "last theorem" stayed open for 358 years.'] },
    { k: 'pascal', n: 'Blaise Pascal', y: '1623–1662', c: '#8c2f39', one: 'His arithmetic triangle organises the binomial coefficients.', secs: ['6-2', '3-2'],
      bio: ['Pascal wrote his Treatise on the Arithmetical Triangle in 1654. Each entry is the sum of the two above it, which is Pascal\'s identity C(n, k) = C(n−1, k−1) + C(n−1, k).', 'In the same treatise he argued from one case to the next in a way that is an early use of mathematical induction.'] },
    { k: 'euler', n: 'Leonhard Euler', y: '1707–1783', c: '#1a3fb8', one: 'Solved the Königsberg bridges problem and started graph theory.', secs: ['8-1', '5-4'],
      bio: ['Euler was the most prolific mathematician in history. In 1736 he showed that no walk through Königsberg crosses each of its seven bridges exactly once.', 'His key step was to ignore distances and keep only land masses (vertices) and bridges (edges). The answer depends on the degrees of the vertices, the same idea behind the Handshaking Theorem in Chapter 8.'] },
    { k: 'gauss', n: 'Carl Friedrich Gauss', y: '1777–1855', c: '#0f6b8c', one: 'Introduced the ≡ notation for congruence.', secs: ['3-1', '5-2', '5-5'],
      bio: ['A well-known story says that as a schoolboy Gauss added 1 + 2 + … + 100 at once by pairing the terms into 50 pairs that each sum to 101. That is the sum formula n(n+1)/2 from Chapter 3.', 'In his Disquisitiones Arithmeticae (1801) he introduced the notation a ≡ b (mod m) and gave a careful proof that factorisation into primes is unique, the Fundamental Theorem of Arithmetic.'] },
    { k: 'boole', n: 'George Boole', y: '1815–1864', c: '#b5531c', one: 'Turned logic into algebra with values 0 and 1.', secs: ['1-1', '1-3', '9-2'],
      bio: ['Boole was a largely self-taught English mathematician. In The Laws of Thought (1854) he treated logical statements like algebra, with true and false as 1 and 0.', 'Every truth table, logic circuit and Boolean matrix in this course uses his algebra, and so does every digital computer.'] },
    { k: 'demorgan', n: 'Augustus De Morgan', y: '1806–1871', c: '#3d5a1e', one: 'His laws say how negation passes through "and" and "or".', secs: ['1-3', '4-2', '3-2'],
      bio: ['De Morgan stated the laws ¬(p ∧ q) ≡ ¬p ∨ ¬q and ¬(p ∨ q) ≡ ¬p ∧ ¬q. The same laws hold for sets with complement, union and intersection.', 'He also gave the name "mathematical induction" to the method of proof in Chapter 3.'] },
    { k: 'dirichlet', n: 'P. G. L. Dirichlet', y: '1805–1859', c: '#6b3d2b', one: 'Used the pigeonhole principle in number theory.', secs: ['6-1'],
      bio: ['Dirichlet used the simple fact that n + 1 objects in n boxes force two into the same box to prove results in number theory. In German it is still called his "drawer principle".', 'It is the Pigeonhole Principle of Chapter 6.'] },
    { k: 'cayley', n: 'Arthur Cayley', y: '1821–1895', c: '#2d4f8c', one: 'Defined matrix algebra: sums, products and inverses.', secs: ['9-1', '8-1'],
      bio: ['In his 1858 memoir on the theory of matrices Cayley treated a matrix as a single object you can add, multiply and invert. Matrix multiplication is not commutative, which surprised people at the time.', 'He also counted trees, an early result in graph theory.'] },
    { k: 'cantor', n: 'Georg Cantor', y: '1845–1918', c: '#a33b20', one: 'Showed that some infinities are bigger than others.', secs: ['4-1', '4-4'],
      bio: ['Cantor created set theory. In 1874 he proved that the real numbers cannot be listed, so they are uncountable, while the rationals can be.', 'In 1891 he gave the diagonal argument and proved that every set is strictly smaller than its power set, Cantor\'s Theorem (4.4.18 in the notes). Many mathematicians of his day rejected these ideas.'],
      q: ['The essence of mathematics lies in its freedom.', 'Georg Cantor, 1883'] },
    { k: 'peano', n: 'Giuseppe Peano', y: '1858–1932', c: '#4b6b1e', one: 'Made induction one of the axioms of the natural numbers.', secs: ['3-2', '3-3'],
      bio: ['In 1889 Peano gave a short list of axioms for the natural numbers. One of them says that a set containing 0 and closed under "add one" contains every natural number.', 'That axiom is exactly why proof by induction works.'] },
    { k: 'hilbert', n: 'David Hilbert', y: '1862–1943', c: '#1e5a6b', one: 'Defended Cantor and posed the problems that shaped a century.', secs: ['4-4', '4-5'],
      bio: ['Hilbert was a leading mathematician of the early 20th century. His 1900 list of 23 problems opened with Cantor\'s continuum hypothesis.', 'His imaginary hotel with infinitely many rooms, always able to take one more guest, is a standard way to picture countable infinity.'],
      q: ['No one shall expel us from the paradise that Cantor has created.', 'David Hilbert, 1926'] },
    { k: 'russell', n: 'Bertrand Russell', y: '1872–1970', c: '#5e2b6b', one: 'Found the paradox in the set of all sets that are not members of themselves.', secs: ['4-5'],
      bio: ['In 1901 Russell asked about the set R of all sets that are not members of themselves. If R ∈ R then R ∉ R, and if R ∉ R then R ∈ R.', 'He told Frege in a letter in 1902, just as Frege\'s book on the foundations of arithmetic was being printed. The paradox showed that "naive" set theory needs rules about which collections count as sets.'] },
    { k: 'hasse', n: 'Helmut Hasse', y: '1898–1979', c: '#6b5a1e', one: 'The diagrams for partial orders carry his name.', secs: ['7-3'],
      bio: ['Hasse was a German number theorist. He used simplified drawings of partial orders, keeping only the covering relations and drawing larger elements higher, so no arrows are needed.', 'These Hasse diagrams appear in Chapter 7.'] },
    { k: 'wiles', n: 'Andrew Wiles', y: 'born 1953', c: '#1e6b4b', one: 'Proved Fermat\'s Last Theorem in 1994.', secs: ['2-3', '5-1'],
      bio: ['Wiles read about Fermat\'s Last Theorem in a library at age 10. He worked on it in secret for seven years and announced a proof in 1993.', 'A gap was found. With Richard Taylor he repaired it in 1994, and the proof was published in 1995, 358 years after Fermat\'s note.'] }
  ];
  D.peopleFor = id => D.PEOPLE.filter(p => p.secs.includes(id));

  // ---------- glossary (English term → Arabic) ----------
  // longer phrases first so they win over single words
  D.GLOSS = [
    ['logical equivalence', 'التكافؤ المنطقي', 1], ['equivalence relation', 'علاقة تكافؤ', 7], ['equivalence class', 'صنف تكافؤ', 7],
    ['partial order', 'ترتيب جزئي', 7], ['total order', 'ترتيب كلي', 7], ['power set', 'مجموعة القوة', 4],
    ['mathematical induction', 'الاستقراء الرياضي', 3], ['strong induction', 'الاستقراء القوي', 3], ['proof by contradiction', 'البرهان بالتناقض', 2],
    ['rule of inference', 'قاعدة استدلال', 2], ['rules of inference', 'قواعد الاستدلال', 2], ['modus ponens', 'قاعدة الإثبات (الوضع)', 2],
    ['greatest common divisor', 'القاسم المشترك الأكبر', 5], ['prime number', 'عدد أولي', 5], ['pigeonhole principle', 'مبدأ برج الحمام', 6],
    ['universal quantifier', 'مُكمِّم كلي (لكل)', 1], ['existential quantifier', 'مُكمِّم وجودي (يوجد)', 1], ['truth table', 'جدول الصواب', 1],
    ['empty set', 'المجموعة الخالية', 4], ['cartesian product', 'الضرب الديكارتي', 4], ['inverse function', 'الدالة العكسية', 4],
    ['identity matrix', 'مصفوفة الوحدة', 9], ['zero-one matrix', 'مصفوفة صفرية-أحادية', 9], ['boolean product', 'الضرب البولياني', 9],
    ['complete graph', 'بيان تام', 8], ['bipartite', 'ثنائي التجزئة', 8], ['handshaking', 'المصافحة', 8],
    ['proposition', 'قضية', 1], ['negation', 'النفي', 1], ['conjunction', 'الوصل (و)', 1], ['disjunction', 'الفصل (أو)', 1],
    ['implication', 'الاقتضاء (إذا… فإن)', 1], ['biconditional', 'الشرط الثنائي (إذا وفقط إذا)', 1], ['converse', 'العكس', 1], ['contrapositive', 'عكس النقيض', 1],
    ['tautology', 'تحصيل حاصل (صائبة دائمًا)', 1], ['contradiction', 'تناقض', 1], ['contingency', 'قضية ممكنة (احتمالية)', 1],
    ['predicate', 'محمول (دالة قضوية)', 1], ['quantifier', 'مُكمِّم (سور)', 1], ['domain', 'المجال', 1],
    ['premise', 'مقدمة', 2], ['conclusion', 'نتيجة (خلاصة)', 2], ['theorem', 'مبرهنة', 2], ['lemma', 'مأخوذة (تمهيدية)', 2], ['corollary', 'نتيجة لازمة', 2],
    ['counterexample', 'مثال مضاد', 2], ['sequence', 'متتالية', 3], ['summation', 'مجموع', 3],
    ['subset', 'مجموعة جزئية', 4], ['union', 'الاتحاد', 4], ['intersection', 'التقاطع', 4], ['complement', 'المتممة', 4], ['cardinality', 'العدد الأصلي (الكاردينالية)', 4],
    ['injective', 'متباينة (واحد لواحد)', 4], ['surjective', 'غامرة (شاملة)', 4], ['bijective', 'تقابل', 4], ['bijection', 'تقابل', 4], ['countable', 'قابلة للعد', 4], ['uncountable', 'غير قابلة للعد', 4],
    ['codomain', 'المجال المقابل', 4], ['composition', 'التركيب', 4],
    ['divisibility', 'قابلية القسمة', 5], ['divisor', 'قاسم', 5], ['congruence', 'التطابق', 5], ['congruent', 'متطابق', 5], ['remainder', 'باقي القسمة', 5], ['composite', 'عدد مؤلف', 5],
    ['permutation', 'تبديل', 6], ['combination', 'توفيق', 6],
    ['relation', 'علاقة', 7], ['reflexive', 'انعكاسية', 7], ['symmetric', 'تماثلية', 7], ['antisymmetric', 'تخالفية', 7], ['transitive', 'متعدية', 7], ['partition', 'تجزئة', 7], ['poset', 'مجموعة مرتبة جزئيًا', 7],
    ['graph', 'بيان (رسم)', 8], ['vertex', 'رأس', 8], ['vertices', 'رؤوس', 8], ['edge', 'حافة (ضلع)', 8], ['degree', 'درجة', 8], ['adjacent', 'متجاور', 8],
    ['matrix', 'مصفوفة', 9], ['matrices', 'مصفوفات', 9], ['transpose', 'المنقول', 9]
  ];
})();
