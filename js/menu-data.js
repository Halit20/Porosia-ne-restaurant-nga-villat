/* ==========================================================================
   BATLLAVA PREMIUM RESORT — MENUJA (të dhënat)
   --------------------------------------------------------------------------
   KËTU NDRYSHOHEN ÇMIMET, EMRAT DHE ARTIKUJT. Nuk duhet prekur asgjë tjetër.

   Çdo artikull ka formën:
     it('Emri shqip', 'English name', ÇMIMI, 'përshkrimi shqip', 'english description')

   - Nëse emri anglisht është njëjtë me shqipen, shkruaje null.
   - Përshkrimi është opsional (shkruaje null nëse nuk ka).
   - Për të hequr një artikull: fshije rreshtin e tij.
   - Për ta ndryshuar çmimin: ndrysho vetëm numrin (p.sh. 4.90).
   ========================================================================== */

(function () {
  'use strict';

  var it = function (sq, en, p, dsq, den, extra) {
    var o = { sq: sq, en: en || sq, p: p, dsq: dsq || '', den: den || dsq || '' };
    if (extra) for (var k in extra) o[k] = extra[k];
    return o;
  };
  var sub = function (sq, en) { return { sub: true, sq: sq, en: en }; };

  /* Verërat: kodi, emri, stili, rrushi, alkooli, rajoni */
  var STYLE = {
    dry:  { sq: 'E thatë',        en: 'Dry' },
    semi: { sq: 'Gjysmë e thatë', en: 'Semi dry' },
    fruit:{ sq: 'Frutore',        en: 'Fruity' }
  };
  var wine = function (code, name, style, grape, alc, region, price) {
    var s = STYLE[style];
    var tail = [grape, alc, region].join(' · ');
    return it(name, null, price, s.sq + ' · ' + tail, s.en + ' · ' + tail, { code: String(code).padStart(3, '0') });
  };

  window.BATLLAVA_MENU = {
    resort: 'Batllava Premium Resort',
    villas: 20,
    /* Numri ku shkojnë porosit (WhatsApp / Viber), pa + dhe pa hapësira */
    phoneIntl: '38348102102',
    phoneDisplay: '048 102 102',
    /* Mëngjesi shërbehet deri në këtë orë (ora e Kosovës). null = pa kufizim. */
    breakfastUntilHour: 10,
    timezone: 'Europe/Belgrade',

    categories: [

      /* ------------------------------------------------------------ */
      { id: 'mengjes', sq: 'Mëngjesi', en: 'Breakfast', until: true,
        noteSq: 'Shërbehet deri në ora 10:00', noteEn: 'Served until 10:00',
        items: [
          it('Mëngjes Premium për 1 person', 'Premium Breakfast for 1 person', 6.00,
             'vezë me suxhuk në tavë, domate, tranguj, djathë, long shtëpie, ajvar, ullinj',
             'eggs with sausage in a pan, tomatoes, cucumbers, cheese, homemade cheese cream with peppers, ajvar, olives'),
          it('Llokuma', 'Llokuma (fried dough)', 3.80,
             '5 llokuma, djathë, ajvar, domate, ullinj, long shtëpie',
             '5 llokuma [fried dough balls], cheese, ajvar, tomatoes, olives, homemade cheese cream with peppers'),
          it('Omlet me proshutë', 'Omelette with ham', 4.00, '3 vezë, proshutë', '3 eggs, ham'),
          it('Omlet me djathë', 'Omelette with cheese', 4.00, '3 vezë, djathë', '3 eggs, cheese'),
          it('Mëngjes Premium për 2 persona', 'Premium Breakfast for 2 persons', 18.00,
             'llokuma, kroasan, petulla amerikane, vezë të tundura, long shtëpie, kaçkavall, djathë, ajvar, domate, tranguj, ullinj, mjaltë, aerokrem, xhem, lëng portokalli',
             'llokuma, croissant, pancakes/crepes, scrambled eggs, homemade cheese cream with peppers, hard cheese, cheese, ajvar, tomatoes, cucumbers, olives, honey, aerokrem, jam, orange juice')
        ] },

      /* ------------------------------------------------------------ */
      { id: 'supa', sq: 'Supat', en: 'Soups', items: [
          it('Supë peshku', 'Fish soup', 4.00),
          it('Supë pule', 'Chicken soup', 3.50),
          it('Supë me perime', 'Vegetable soup', 3.00)
        ] },

      /* ------------------------------------------------------------ */
      { id: 'sallata', sq: 'Sallatat', en: 'Salads', items: [
          it('Sallatë Premium', 'Premium salad', 6.20,
             'sallatë jeshile, rukola, domatina, frut i stinës, arra, shegë, parmixhan, rrush i thatë, dressing',
             'green salad, arugula, cherry tomatoes, seasonal fruit, walnuts, pomegranate, parmesan, raisins, dressing'),
          it('Sallatë shqiptare', 'Albanian salad', 4.00,
             'sallatë jeshile, domate, tranguj, spec, karotë, qepë e kuqe, misër, ullinj, djathë',
             'green salad, tomatoes, cucumbers, pepper, carrot, red onion, sweet corn, olives, cheese'),
          it('Sallatë shope', 'Shopska salad', 3.50,
             'domate, tranguj, spec, qepë, djathë', 'tomatoes, cucumbers, pepper, onion, cheese'),
          it('Sallatë rukola', 'Arugula salad', 5.90,
             'rukola, domatina, parmixhan, uthull balsamik', 'arugula, cherry tomatoes, parmesan, balsamic vinegar'),
          it('Sallatë cezar', 'Caesar salad', 5.70,
             'sallatë iceberg, domatina, copëza buke të thekur, copëza pule, parmixhan, salcë cezar shtëpie',
             'iceberg salad, cherry tomatoes, croutons, chicken pieces, parmesan, house caesar dressing')
        ] },

      /* ------------------------------------------------------------ */
      { id: 'antipasta', sq: 'Antipasta', en: 'Antipasta', noteSq: 'Të ftohta dhe të ngrohta', noteEn: 'Cold and hot', items: [
          it('Proshutë dhe djathëra të ndryshme', 'Mixed cold cuts and cheeses', 6.50),
          it('Brusketa mesdhetare', 'Mediterranean bruschetta', 3.40,
             'domate, majdanoz, hudhër, djathë i bardhë', 'tomatoes, parsley, garlic, white cheese'),
          it('Kërpudha në zgarë', 'Grilled mushrooms', 4.50),
          it('Djathë i fërguar me susam', 'Fried cheese with sesame', 4.50),
          it('Mix perimesh', 'Mixed vegetables', 4.00),
          it('Djathë shtëpie', 'Home cheese', 3.50),
          it('Speca të fërguar', 'Fried peppers', 3.50)
        ] },

      /* ------------------------------------------------------------ */
      { id: 'pasta', sq: 'Pasta', en: 'Pasta', items: [
          it('Linguine bolonjeze', 'Linguine Bolognese', 7.50,
             'vaj ulliri, salcë domatesh, mish i bluar, borzilok, parmixhan',
             'olive oil, tomato sauce, minced meat, basil, parmesan'),
          it('Penne pule dhe perime', 'Penne with chicken and vegetables', 7.50,
             'vaj ulliri, pulë, perime sezonale', 'olive oil, chicken, seasonal vegetables'),
          it('Penne me mish viçi', 'Penne steak', 9.00,
             'vaj ulliri, copëza bifteku, perime, parmixhan', 'olive oil, steak pieces, vegetables, parmesan'),
          it('Linguine me karkalec', 'Linguine with shrimp', 11.00,
             'vaj ulliri, karkalec, kungulleshkë, hudhër dhe domatina',
             'olive oil, shrimp, zucchini, garlic, cherry tomatoes')
        ] },

      /* ------------------------------------------------------------ */
      { id: 'rizotto', sq: 'Rizotto', en: 'Risotto', items: [
          it('Rizotto me perime', 'Vegetable risotto', 6.50),
          it('Rizotto me kërpudha mali', 'Wild mushroom risotto', 6.50),
          it('Rizotto me pulë', 'Chicken risotto', 7.50),
          it('Rizotto me karkaleca', 'Shrimp risotto', 11.00)
        ] },

      /* ------------------------------------------------------------ */
      { id: 'pizza', sq: 'Pizza', en: 'Pizza', items: [
          it('Margarita', null, 4.90, 'salcë domatesh, kaçkavall', 'tomato sauce, cheese'),
          it('Premium', null, 7.50,
             'salcë domatesh, proshutë, kaçkavall, suxhuk, spec, kërpudha të freskëta',
             'tomato sauce, ham, cheese, pepperoni, pepper, fresh mushrooms'),
          it('Proshutë', 'Ham', 6.50, 'salcë domatesh, kaçkavall, proshutë', 'tomato sauce, cheese, ham'),
          it('Pepperoni', null, 6.50, 'salcë domatesh, djathë, kaçkavall, pepperoni', 'tomato sauce, cheese, pepperoni'),
          it('Funghi', 'Mushrooms', 6.50,
             'salcë domatesh, kaçkavall, lloje të ndryshme kërpudhash', 'tomato sauce, cheese, assorted mushrooms'),
          it('Tuna', null, 6.50, 'salcë domatesh, kaçkavall, ton, ullinj', 'tomato sauce, cheese, tuna, olives'),
          it('Vegjetariane', 'Vegetarian', 6.50,
             'salcë domatesh, kaçkavall, kërpudha, qepë, domate, spec i kuq, kungulleshkë',
             'tomato sauce, cheese, mushrooms, onions, tomatoes, red pepper, zucchini')
        ] },

      /* ------------------------------------------------------------ */
      { id: 'mish', sq: 'Mish', en: 'Meat', items: [
          it('Biftek me salcë pfeffer ose me sos me kërpudha', 'Beef with pepper or mushroom sauce', 17.00,
             'mish i pjekur në skarë, salcë piperi ose sos me kërpudha, shoqërohet me patate dhe perime',
             'grilled beef with pepper or mushroom sauce, served with potatoes and vegetables'),
          it('Mish viçi në zgarë', 'Grilled veal', 14.00,
             'mish i pjekur në skarë, shoqërohet me patate dhe perime',
             'grilled veal, served with potatoes and vegetables'),
          it('Pjekje viçi (rosto viçi)', 'Roasted veal', 11.50,
             'mish i zier me salcë demiglas, shoqërohet me patate dhe perime',
             'boiled meat with demi-glace sauce, served with potatoes and vegetables'),
          it('Pulë vieneze', 'Chicken schnitzel', 9.00,
             'file pule, vezë, thërrime buke', 'chicken fillet, eggs, bread crumbs'),
          it('File pule', 'Chicken fillet', 8.00,
             'shoqërohet me patate, perime dhe salcë kërpudhash',
             'served with potatoes, vegetables and mushroom sauce'),
          it('Gjoks pule në zgarë', 'Grilled chicken breast', 10.00,
             'gjoks pule, shoqërohet me patate, perime dhe salcë kërpudhash',
             'served with potatoes, vegetables and mushroom sauce'),
          it('Medalion viçi me salcë kërpudhash', 'Veal medallion with mushroom sauce', 17.00,
             'perime sezonale, patate, salcë kërpudhash', 'seasonal vegetables, potatoes, mushroom sauce'),
          it('Biftek në tavë', 'Steak casserole', 15.50,
             'copëza bifteku, perime, salcë mishi', 'beef pieces, vegetables, meat sauce'),
          it('Mish viçi në tavë', 'Veal in casserole', 11.50,
             'mish i zier, perime, salcë mishi', 'boiled meat, vegetables, meat sauce'),
          it('Mix mishi', 'Mixed meat', 12.00,
             'mish viçi, gjoks pule, fileto viçi, shoqërohet me kajmak, patate, perime dhe salcë sipas dëshirës',
             'beef, veal fillet, chicken breast, with kajmak, potatoes, vegetables and sauce of choice'),
          it('Muskuj në tavë', 'Casserole-baked beef', 12.00,
             'muskuj të zier, shoqërohet me perime dhe patate', 'boiled beef, served with vegetables and potatoes')
        ] },

      /* ------------------------------------------------------------ */
      { id: 'peshk', sq: 'Peshk', en: 'Fish', items: [
          it('Troftë në zgarë', 'Grilled trout', 8.00,
             'shërbehet me perime dhe patate', 'served with vegetables and potatoes'),
          it('Levrek në zgarë', 'Grilled seabass', 14.00,
             'shërbehet me perime dhe patate', 'served with vegetables and potatoes'),
          it('Orada / koc në zgarë', 'Grilled seabream', 14.00,
             'shërbehet me perime dhe patate', 'served with vegetables and potatoes'),
          it('Stejk salmoni', 'Salmon steak', 16.00,
             'shërbehet me perime, patate dhe salcë kopre', 'served with vegetables, potatoes and dill sauce'),
          it('Karkaleca në zgarë', 'Grilled shrimp', 14.50),
          it('Karkaleca me kadaif', 'Shrimp with kadaif', 16.00)
        ] },

      /* ------------------------------------------------------------ */
      { id: 'tradicionale', sq: 'Tradicionale', en: 'Traditional', items: [
          it('Pogaçe', null, 4.00),
          it('Speca në mazë', 'Peppers in cream', 4.00),
          it('Fli shtëpie', 'Homemade fli', 4.00),
          it('Turshi stinore', 'Seasonal pickles', 3.00),
          it('Ajvar shtëpie', 'Homemade ajvar', 3.00),
          it('Long me speca', 'Pepper cream spread', 2.50)
        ] },

      /* ------------------------------------------------------------ */
      { id: 'femije', sq: 'Menu e fëmijëve', en: 'Kids menu', items: [
          it('Pomfrit me djathë', 'French fries with cheese', 4.00),
          it('Pomfrit', 'French fries', 3.50),
          it('Mini pizza', null, 4.00),
          it('Makarona me djathë', 'Mac and cheese', 3.50),
          it('Chicken fingers', null, 5.00,
             'shërbehet me patate të skuqura dhe salcë kokteji', 'served with French fries and cocktail sauce')
        ] },

      /* ------------------------------------------------------------ */
      { id: 'embelsira', sq: 'Ëmbëlsirat', en: 'Desserts', items: [
          it('Trileçe', 'Tres leches cake', 2.00),
          it('Torte me fruta', 'Cake with fruits', 2.00),
          it('Malaga', null, 2.00),
          it('Rafaelo', null, 2.00),
          it('Kinder', null, 2.50),
          it('Red Velvet', null, 2.50)
        ] },

      /* ------------------------------------------------------------ */
      { id: 'ftohta', sq: 'Pije të ftohta', en: 'Cold drinks', items: [
          sub('Ujë', 'Water'),
          it('Ujë Rugove 0.25 l (natyral)', 'Rugove water 0.25 l (still)', 1.50),
          it('Ujë Rugove 0.25 l (mineral)', 'Rugove water 0.25 l (sparkling)', 1.50),
          it('Ujë Rugove 0.75 l', null, 3.00),
          sub('Pije të gazuara', 'Soft drinks'),
          it('Coca Cola', null, 1.70),
          it('Fanta', null, 1.70),
          it('Sprite', null, 1.70),
          it('Tonic', null, 1.70),
          it('Schweppes', null, 1.70),
          it('Ice Tea', null, 1.70),
          sub('Lëngje', 'Juices'),
          it('Lëng molle', 'Apple juice', 1.70),
          it('Lëng pjeshke', 'Peach juice', 1.70),
          it('Lëng portokalli', 'Orange juice', 1.70),
          it('Lëng dredhëze', 'Blackberry juice', 1.70),
          it('Lëng boronice', 'Blueberry juice', 1.70),
          it('Lëng ACE', 'ACE juice', 1.70),
          sub('Energjike', 'Energy drink'),
          it('Red Bull', null, 3.00)
        ] },

      /* ------------------------------------------------------------ */
      { id: 'ngrohta', sq: 'Pije të ngrohta', en: 'Hot drinks', items: [
          sub('Kafe', 'Coffee'),
          it('Espresso', null, 1.20),
          it('Makiato e vogël', 'Small macchiato', 1.20),
          it('Makiato e madhe', 'Large macchiato', 1.50),
          it('Amerikane', 'Americano', 1.50),
          it('Pa Plum', null, 1.50),
          it('Double Espresso', null, 2.50),
          it('Cappuccino', null, 2.00),
          it('Latte', null, 1.50),
          it('Ice Coffee', null, 2.00),
          it('Bambi', null, 1.50),
          sub('Çaj', 'Tea'),
          it('Çaj i zi', 'Black tea', 1.20),
          it('Çaj kamomil', 'Chamomile tea', 1.20),
          it('Çaj i gjelbër', 'Green tea', 1.20),
          it('Çaj mente', 'Mint tea', 1.20),
          it('Çaj frutash', 'Fruit tea', 1.20)
        ] },

      /* ------------------------------------------------------------ */
      { id: 'alkool', sq: 'Pije alkoolike', en: 'Spirits', items: [
          it('Raki shtëpie', 'Homemade rakia', 3.00),
          it('Raki kumbulle', 'Plum rakia', 3.00),
          it('Raki dardhe', 'Pear rakia', 3.00),
          it('Raki ftoni', 'Quince rakia', 3.00),
          it('Vodka', null, 3.00),
          it('Gin', null, 3.50),
          it('Stock', null, 4.00),
          it('Johnnie Walker', null, 4.00),
          it('Ballantine’s', null, 4.00),
          it('Chivas Regal', null, 4.00),
          it('Jack Daniel’s', null, 4.00),
          it('Smirnoff Ice', null, 4.00)
        ] },

      /* ------------------------------------------------------------ */
      { id: 'vere', sq: 'Verërat', en: 'Wines', items: [
          sub('Verë e shtëpisë', 'House wine'),
          it('Verë e bardhë 1 l', 'White wine 1 l', 16.00),
          it('Verë e kuqe 1 l', 'Red wine 1 l', 16.00),

          sub('Në shishe 0.187 l', 'By the bottle 0.187 l'),
          it('Tarani (e bardhë)', 'Tarani (white)', 5.00, 'Sauvignon', 'Sauvignon'),
          it('Tarani (e kuqe)', 'Tarani (red)', 5.00, 'Malbec', 'Malbec'),
          it('Bodrumi i Vjetër (e bardhë)', 'Bodrumi i Vjetër (white)', 4.00, 'Chardonnay', 'Chardonnay'),
          it('Bodrumi i Vjetër (e kuqe)', 'Bodrumi i Vjetër (red)', 4.00, 'Cabernet Sauvignon', 'Cabernet Sauvignon'),
          it('Stone Castle – Lulëkuqja e Kosovës (e kuqe)', 'Stone Castle – Lulëkuqja e Kosovës (red)', 4.00, 'Pinot Noir, Vranac', 'Pinot Noir, Vranac'),
          it('Alexandria (e bardhë)', 'Alexandria (white)', 5.00, 'Riesling', 'Riesling'),
          it('Alexandria (e kuqe)', 'Alexandria (red)', 5.00, 'Cabernet Sauvignon', 'Cabernet Sauvignon'),
          it('Pro Corde (e kuqe)', 'Pro Corde (red)', 5.00, 'Vranac', 'Vranac'),
          it('Plantaze (e bardhë)', 'Plantaze (white)', 5.00, 'Chardonnay', 'Chardonnay'),
          it('Plantaze (e kuqe)', 'Plantaze (red)', 5.00, 'Vranac', 'Vranac'),

          sub('Në shishe 200 ml', 'By the bottle 200 ml'),
          it('Canti – Prosecco Extra Dry 200 ml', null, 7.00, 'Glera', 'Glera'),

          sub('Në shishe 0.375 l', 'By the bottle 0.375 l'),
          it('Italo Cescon 0.375 l (e bardhë)', 'Italo Cescon 0.375 l (white)', 15.00, 'Pinot Grigio', 'Pinot Grigio'),
          it('Italo Cescon 0.375 l (e kuqe)', 'Italo Cescon 0.375 l (red)', 15.00, 'Cabernet Sauvignon', 'Cabernet Sauvignon'),

          sub('Verëra shkumbuese', 'Sparkling wines'),
          it('Fantinel One & Only Rosé – Prosecco', null, 30.00,
             'Chardonnay, Pinot Noir · 12% · shishe 0.75 l · Prosecco, Itali',
             'Chardonnay, Pinot Noir · 12% · 0.75 l bottle · Prosecco, Italy'),

          sub('Verërat e kuqe – shishe 0.75 l', 'Red wines – 0.75 l bottle'),
          wine(307, 'Tarani', 'fruit', 'Malbec', '12.5%', 'Toulouse, Francë', 20),
          wine(230, 'Fantinel', 'semi', 'Merlot', '13%', 'Friuli, Itali', 22),
          wine(292, 'Gran Sasso – Sangiovese', 'dry', 'Sangiovese', '12.5%', 'Abruzzo, Itali', 28),
          wine(13,  'Bodrumi i Vjetër – Cabernet Sauvignon', 'dry', 'Cabernet Sauvignon', '13.5%', 'Rahovec, Kosovë', 20),
          wine(14,  'Bodrumi i Vjetër – Vranac', 'dry', 'Vranac', '13.5%', 'Rahovec, Kosovë', 20),
          wine(15,  'Bodrumi i Vjetër – Merlot', 'dry', 'Merlot', '13.5%', 'Rahovec, Kosovë', 20),
          wine(16,  'Elephant', 'dry', 'Cabernet Sauvignon', '13.5%', 'Rahovec, Kosovë', 30),
          wine(17,  'Stone Castle', 'dry', 'Cabernet Sauvignon', '13.5%', 'Rahovec, Kosovë', 20),
          wine(18,  'Stone Castle – Reserve', 'dry', 'Cabernet Sauvignon', '13.5%', 'Rahovec, Kosovë', 30),
          wine(19,  'SHE – Red', 'dry', 'Cabernet Sauvignon', '14%', 'Suharekë, Kosovë', 50),
          wine(20,  'Plantaze', 'dry', 'Vranac', '13.5%', 'Podgoricë, Mali i Zi', 20),
          wine(21,  'Pro Corde', 'dry', 'Vranac', '13.5%', 'Podgoricë, Mali i Zi', 20),
          wine(22,  'Alexandria', 'dry', 'Cabernet Sauvignon', '13%', 'Tikvesh, Maqedonia e Veriut', 20),
          wine(23,  'Alexandria Premium Cuvée', 'dry', 'Cabernet, Merlot, Vranac', '13.5%', 'Tikvesh, Maqedonia e Veriut', 25),
          wine(24,  'Babuna', 'dry', 'Syrah, Vranac, Plavac Mali', '13.5%', 'Tikvesh, Maqedonia e Veriut', 35),
          wine(25,  'Italo Cescon', 'semi', 'Cabernet', '13.5%', 'Veneto, Itali', 15),
          wine(26,  'Chianti Classico', 'semi', 'Sangiovese', '13.5%', 'Toscana, Itali', 20),
          wine(257, 'Vigne Vecchie – Primitivo di Manduria', 'dry', 'Primitivo', '14.5%', 'Puglia, Itali', 50),
          it('Lambrusco', null, 25.00)
        ] }
    ]
  };

  /* Zëvendëso emrat e vendeve në anglisht për përshkrimin e verërave */
  var REG = {
    'Francë': 'France', 'Itali': 'Italy', 'Kosovë': 'Kosovo',
    'Mali i Zi': 'Montenegro', 'Maqedonia e Veriut': 'North Macedonia'
  };
  window.BATLLAVA_MENU.categories.forEach(function (c) {
    c.items.forEach(function (x) {
      if (x.code && x.den) {
        Object.keys(REG).forEach(function (k) { x.den = x.den.split(k).join(REG[k]); });
        x.den = x.den.replace('Podgoricë', 'Podgorica');
      }
    });
  });
})();
